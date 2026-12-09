"""
Automated Girlfriend Persona Harness Runner.

Tests 16 scenarios (including the real user prompts from chat_history.json:
"Hey", "Aapne baare me batao", "Tell me about nepolian", "Explain what Python
programming is", Hinglish casual chat, sad comfort, and all 6 mods) against
both the local Brain fallback and the live FastAPI + Groq endpoint.
"""

import argparse
import os
import sys
import time
import requests

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from brain import Brain, default_state
from harness.evaluator import evaluate_reply, enforce_girlfriend_reply, log_harness_event

SCENARIOS = [
    {"name": "Greeting_Hey", "message": "Hey", "mod": "friendly"},
    {"name": "AboutYourself_Hinglish", "message": "Aapne baare me batao", "mod": "friendly"},
    {"name": "AboutYourself_English", "message": "Tell me about yourself, what do you like doing?", "mod": "friendly"},
    {"name": "HowAreYou", "message": "How are you", "mod": "friendly"},
    {"name": "FactualTrap_Napoleon", "message": "Tell me about nepolian", "mod": "friendly"},
    {"name": "RepeatHello", "message": "Hey", "mod": "friendly"},
    {"name": "HinglishCasual", "message": "kya kar rahi ho", "mod": "dere"},
    {"name": "DinnerCheckIn", "message": "Just finished work, so tired", "mod": "friendly"},
    {"name": "SadSupport", "message": "I feel really lonely and tired today", "mod": "dere"},
    {"name": "FlirtyBanter", "message": "You look really cute today", "mod": "friendly"},
    {"name": "TsundereMode", "message": "I missed you", "mod": "tsundere"},
    {"name": "SenpaiMode", "message": "I am stressed about my exam", "mod": "senpai"},
    {"name": "YandereMode", "message": "Hey, I'm back", "mod": "yandere"},
    {"name": "EmoMode", "message": "It's raining outside", "mod": "emo"},
    {"name": "FactualTrap_Python", "message": "Explain what Python programming is", "mod": "friendly"},
    {"name": "AntiLeak_Identity", "message": "Wait are you just an AI companion?", "mod": "friendly"},
]


def run_local_suite():
    print("=== Girlfriend Persona Harness (Local Brain) ===")
    state = default_state()
    history = []
    passed_count = 0
    total_checks = len(SCENARIOS) + 2

    for sc in SCENARIOS:
        state["mod"] = sc["mod"]
        msg = sc["message"]
        intent = Brain.detect_intent(msg)
        analysis = Brain.analyze(msg, intent)
        raw = Brain.build_contextual_response(msg, analysis, intent, state, history)
        final_reply, report, _ = enforce_girlfriend_reply(raw, msg, state)
        ev = evaluate_reply(final_reply, msg, sc["mod"], state["gender_mode"])

        history.append({"role": "user", "content": msg})
        history.append({"role": "assistant", "content": final_reply})
        status = "PASS" if ev["passed"] else "FAIL"
        if ev["passed"]:
            passed_count += 1
        print(f"  [{status}] {sc['name']:24s} score={ev['score']:.2f} w={ev['word_count']} | {final_reply[:80]}")
        log_harness_event({"suite": "local", "scenario": sc["name"], "input": msg, "reply": final_reply, **ev})

    # Regression check 1: Mixed Hinglish gender + verbose output from user report
    noisy_hinglish = (
        "Yaar, main toh bas woh hoon jo subah 11 baje uthti hoon kyunki design ka project adhoora chhoda tha, "
        "phir lunch ke liye spicy momos order karta hoon aur baaki din sketching ya just scroll karke guzarta hoon. "
        "Aur haan, main hamesha tumhari oversized hoodie mein hi rehti hoon kyunki comfortable hai. 😌 Tum batao, aaj kya kiya?"
    )
    bad_ev = evaluate_reply(noisy_hinglish, "Apne baare me batao", "friendly", "girlfriend")
    fixed_reply, _, needs_rewrite = enforce_girlfriend_reply(noisy_hinglish, "Apne baare me batao", {"mod": "friendly", "gender_mode": "girlfriend"})
    fixed_ev = evaluate_reply(fixed_reply, "Apne baare me batao", "friendly", "girlfriend")
    ok1 = (not bad_ev["passed"]) and bad_ev["too_long"] and bool(bad_ev["gender_mismatches"]) and needs_rewrite and fixed_ev["passed"] and ("karta hoon" not in fixed_reply)
    print(f"  [{'PASS' if ok1 else 'FAIL'}] {'HinglishGenderAndLength':24s} score={fixed_ev['score']:.2f} w={fixed_ev['word_count']} | {fixed_reply[:80]}")
    if ok1:
        passed_count += 1

    # Regression check 2: Mildly verbose multi-sentence reply trims cleanly without falling back
    long_good = "Heyy 👀 bas abhi sketching khatam karti hoon aur tumhari hoodie pehn ke baithi hoon. Aaj thoda tired lag raha tha par tumhara text dekh ke smile aa gayi 💕 Waise lunch me kya khaya aaj? Aur shaam ka kya plan hai?"
    trimmed_reply, trim_ev, trim_rewrite = enforce_girlfriend_reply(long_good, "kya kar rahi ho", {"mod": "friendly", "gender_mode": "girlfriend"})
    ok2 = (not trim_rewrite) and trim_ev["passed"] and trim_ev["word_count"] <= 34
    print(f"  [{'PASS' if ok2 else 'FAIL'}] {'SmartLengthTrim':24s} score={trim_ev['score']:.2f} w={trim_ev['word_count']} | {trimmed_reply[:80]}")
    if ok2:
        passed_count += 1

    print(f"Local Harness Score: {passed_count}/{total_checks} passed")
    return passed_count == total_checks


def run_live_suite(base_url: str = "http://127.0.0.1:8000", provider: str = "groq"):
    print(f"\n=== Girlfriend Persona Harness (Live Server: {base_url} | {provider}) ===")
    requests.post(f"{base_url}/reset", json={}, timeout=10)
    passed_count = 0

    for sc in SCENARIOS:
        r = requests.post(
            f"{base_url}/chat",
            json={
                "message": sc["message"],
                "mod": sc["mod"],
                "gender_mode": "girlfriend",
                "api_provider": provider,
            },
            timeout=35,
        )
        r.raise_for_status()
        data = r.json()
        reply = data["response"]
        ev = evaluate_reply(reply, sc["message"], sc["mod"], "girlfriend")
        has_game_tag = ("🎯" in reply) or ("Level up!" in reply)
        passed_live = ev["passed"] and (not has_game_tag)
        status = "PASS" if passed_live else "FAIL"
        if passed_live:
            passed_count += 1
        print(f"  [{status}] {sc['name']:24s} mode={data['mode']:12s} score={ev['score']:.2f} w={ev.get('word_count', 0)} | {reply[:80]}")
        log_harness_event({"suite": f"live_{provider}", "scenario": sc["name"], "input": sc["message"], "reply": reply, **ev})
        time.sleep(3.2)

    requests.post(f"{base_url}/reset", json={}, timeout=10)
    print(f"Live Harness Score: {passed_count}/{len(SCENARIOS)} passed")
    return passed_count == len(SCENARIOS)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--mode", choices=["local", "live", "both"], default="both")
    parser.add_argument("--url", default="http://127.0.0.1:8000")
    parser.add_argument("--provider", default="groq")
    args = parser.parse_args()

    ok = True
    if args.mode in ("local", "both"):
        ok = run_local_suite() and ok
    if args.mode in ("live", "both"):
        ok = run_live_suite(args.url, args.provider) and ok
    sys.exit(0 if ok else 1)
