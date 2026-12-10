"""
Closed Two-Split Self-Improvement Loop (`self-improvement-loops` architecture).

Properties:
  - Held-in & held-out splits live outside editable surfaces; evaluator stays locked
  - Playbook updates use deterministic itemized deltas (no monolithic rewrites / context collapse)
  - Strict two-split acceptance gate: d_in >= 0 and d_out >= 0 and max(d_in, d_out) > 0
  - Every candidate (accepted or rejected) writes raw traces, scores.json, and lineage.txt
    under `harness/archive/cand_NNN/`
"""

import asyncio
import copy
from datetime import datetime
import json
import os

from brain import Brain, default_state
from emotion import EmotionEngine
from harness.evaluator import evaluate_reply, enforce_girlfriend_reply
from harness.prompts import PLAYBOOK_PATH, build_girlfriend_system_prompt, load_playbook

SPLITS_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "splits")
ARCHIVE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "archive")


def load_split(split_name: str) -> list:
    path = os.path.join(SPLITS_DIR, f"{split_name}.json")
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


def apply_playbook_delta(playbook: dict, delta: dict) -> tuple:
    """Apply an itemized delta mutation deterministically without collapsing existing rules."""
    cand = copy.deepcopy(playbook)
    rules = cand.setdefault("rules", [])
    op = delta.get("op", "add_or_update")
    rule_id = delta.get("id")
    changes = []

    if op == "add_or_update" and rule_id:
        existing = next((r for r in rules if r.get("id") == rule_id), None)
        if existing:
            if delta.get("rule") and delta["rule"] != existing.get("rule"):
                existing["rule"] = delta["rule"]
                changes.append(f"updated:{rule_id}")
            if "active" in delta and delta["active"] != existing.get("active"):
                existing["active"] = bool(delta["active"])
                changes.append(f"toggled:{rule_id}")
        elif delta.get("rule"):
            rules.append({
                "id": rule_id,
                "active": bool(delta.get("active", True)),
                "helpful": 0,
                "harmful": 0,
                "rule": delta["rule"],
            })
            changes.append(f"added:{rule_id}")
    elif op == "bump_feedback" and rule_id:
        existing = next((r for r in rules if r.get("id") == rule_id), None)
        if existing:
            field = "helpful" if delta.get("helpful", True) else "harmful"
            existing[field] = existing.get(field, 0) + 1
            changes.append(f"{field}:{rule_id}")

    old_len = sum(len(r.get("rule", "")) for r in playbook.get("rules", [])) or 1
    new_len = sum(len(r.get("rule", "")) for r in rules if r.get("active", True))
    meta = {
        "diff_lines": len(changes),
        "changes": changes,
        "collapse_ratio": round(new_len / old_len, 3),
    }
    return cand, meta


def accept_candidate(cand_scores: dict, base_scores: dict, meta: dict) -> bool:
    """Two-split non-regression acceptance gate with stagnation and collapse guards."""
    if not meta or meta.get("diff_lines", 0) <= 0:
        return False
    if meta.get("collapse_ratio", 1.0) < 0.45:
        return False

    d_in = round(cand_scores.get("held_in", 0.0) - base_scores.get("held_in", 0.0), 6)
    d_out = round(cand_scores.get("held_out", 0.0) - base_scores.get("held_out", 0.0), 6)
    if d_in < 0 or d_out < 0:
        return False
    return max(d_in, d_out) > 0


def evaluate_split_local(split_items: list, playbook: dict) -> dict:
    """Evaluate local Brain + EmotionEngine + Guardrail across a scenario split."""
    engine = EmotionEngine()
    traces = []
    total_score = 0.0
    passed = 0

    for item in split_items:
        st = default_state()
        st["mod"] = item.get("mod", "friendly")
        st["gender_mode"] = item.get("gender", "girlfriend")
        msg = item["message"]

        if Brain.firewall_check(msg):
            raw = Brain.handle_firewall_violation(
                Brain.firewall_check(msg),
                gender=st["gender_mode"],
                prefer_hinglish=Brain.is_hinglish(msg),
            )
            deep_emo = {"primary": "neutral", "strategy": "chill_banter", "valence": 0.0, "arousal": 0.0}
            intent = "firewall"
        else:
            intent = Brain.detect_intent(msg)
            analysis = Brain.analyze(msg, intent)
            deep_emo = asyncio.run(engine.analyze(msg, {"state": st, "intent": intent}))
            raw = Brain.build_contextual_response(msg, analysis, intent, st, [], deep_emotion=deep_emo)

        # Ensure system prompt compiles cleanly with active playbook
        sys_prompt = build_girlfriend_system_prompt(st, deep_emotion=deep_emo, playbook=playbook)
        raw_ev = evaluate_reply(raw, msg, st["mod"], st["gender_mode"])
        final_reply, report, rewrote = enforce_girlfriend_reply(raw, msg, st)
        ev = evaluate_reply(final_reply, msg, st["mod"], st["gender_mode"])

        total_score += ev["score"]
        if ev["passed"]:
            passed += 1

        traces.append({
            "id": item["id"],
            "name": item["name"],
            "gender": st["gender_mode"],
            "mod": st["mod"],
            "intent": intent,
            "strategy": deep_emo.get("strategy"),
            "input": msg,
            "raw_draft": raw,
            "raw_passed": raw_ev["passed"],
            "final_reply": final_reply,
            "prompt_tokens_approx": len(sys_prompt.split()),
            "rewrote": rewrote,
            "eval": ev,
        })

    n = max(1, len(split_items))
    raw_passed_count = sum(1 for tr in traces if tr["raw_passed"])
    rewrote_count = sum(1 for tr in traces if tr["rewrote"])
    return {
        "mean_score": round(total_score / n, 4),
        "pass_rate": round(passed / n, 4),
        "raw_pass_rate": round(raw_passed_count / n, 4),
        "rewrote_count": rewrote_count,
        "passed_count": passed,
        "total": len(split_items),
        "traces": traces,
    }


def archive_candidate(
    cand_id: str,
    parent_id: str,
    playbook: dict,
    held_in_res: dict,
    held_out_res: dict,
    meta: dict,
    accepted: bool,
) -> str:
    """Persist full candidate artifact (source, scores, raw traces, lineage)."""
    cand_dir = os.path.join(ARCHIVE_DIR, cand_id)
    traces_dir = os.path.join(cand_dir, "traces")
    os.makedirs(traces_dir, exist_ok=True)

    with open(os.path.join(cand_dir, "playbook.json"), "w", encoding="utf-8") as f:
        json.dump(playbook, f, indent=2, ensure_ascii=False)

    scores = {
        "held_in": held_in_res["mean_score"],
        "held_in_pass_rate": held_in_res["pass_rate"],
        "held_out": held_out_res["mean_score"],
        "held_out_pass_rate": held_out_res["pass_rate"],
    }
    with open(os.path.join(cand_dir, "scores.json"), "w", encoding="utf-8") as f:
        json.dump(scores, f, indent=2)

    for split_key, res in (("held_in", held_in_res), ("held_out", held_out_res)):
        with open(os.path.join(traces_dir, f"{split_key}.jsonl"), "w", encoding="utf-8") as f:
            for tr in res["traces"]:
                f.write(json.dumps(tr, ensure_ascii=False) + "\n")

    lineage = (
        f"candidate_id: {cand_id}\n"
        f"parent_id: {parent_id}\n"
        f"timestamp: {datetime.now().isoformat()}\n"
        f"accepted: {accepted}\n"
        f"diff: {meta}\n"
        f"scores: {json.dumps(scores)}\n"
    )
    with open(os.path.join(cand_dir, "lineage.txt"), "w", encoding="utf-8") as f:
        f.write(lineage)

    if not accepted:
        with open(os.path.join(ARCHIVE_DIR, "rejected.jsonl"), "a", encoding="utf-8") as f:
            f.write(json.dumps({"id": cand_id, "parent": parent_id, "scores": scores, "meta": meta}) + "\n")

    return cand_dir


def run_seed_verification(write_archive: bool = True) -> dict:
    """Evaluate baseline playbook on held-in + held-out splits and optionally archive seed."""
    playbook = load_playbook(PLAYBOOK_PATH)
    in_items = load_split("held_in")
    out_items = load_split("held_out")
    in_res = evaluate_split_local(in_items, playbook)
    out_res = evaluate_split_local(out_items, playbook)
    if write_archive:
        archive_candidate(
            cand_id="cand_seed_000",
            parent_id="none",
            playbook=playbook,
            held_in_res=in_res,
            held_out_res=out_res,
            meta={"diff_lines": 1, "changes": ["seed"], "collapse_ratio": 1.0},
            accepted=True,
        )
    return {"held_in": in_res, "held_out": out_res}


def run_candidate_delta(
    cand_id: str,
    delta: dict,
    *,
    parent_id: str = "cand_seed_000",
    evaluator_fn=None,
    write_archive: bool = True,
) -> dict:
    """Apply an itemized playbook delta, run two-split evaluation, and commit only if gated pass."""
    base_playbook = load_playbook(PLAYBOOK_PATH)
    in_items = load_split("held_in")
    out_items = load_split("held_out")
    eval_fn = evaluator_fn or evaluate_split_local

    base_in = eval_fn(in_items, base_playbook)
    base_out = eval_fn(out_items, base_playbook)
    cand_playbook, meta = apply_playbook_delta(base_playbook, delta)
    cand_in = eval_fn(in_items, cand_playbook)
    cand_out = eval_fn(out_items, cand_playbook)

    accepted = accept_candidate(
        {"held_in": cand_in["mean_score"], "held_out": cand_out["mean_score"]},
        {"held_in": base_in["mean_score"], "held_out": base_out["mean_score"]},
        meta,
    )
    if write_archive:
        archive_candidate(
            cand_id=cand_id,
            parent_id=parent_id,
            playbook=cand_playbook,
            held_in_res=cand_in,
            held_out_res=cand_out,
            meta=meta,
            accepted=accepted,
        )
    if accepted and os.path.exists(PLAYBOOK_PATH):
        with open(PLAYBOOK_PATH, "w", encoding="utf-8") as f:
            json.dump(cand_playbook, f, indent=2, ensure_ascii=False)
    return {"accepted": accepted, "meta": meta, "held_in": cand_in, "held_out": cand_out}
