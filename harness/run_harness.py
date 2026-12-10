"""
Automated Indian Partner Persona & Two-Split Loop Harness Runner.

Evaluates both held-in & held-out conversation splits against the local Brain,
and optionally tests live FastAPI endpoints with regression & thinking traces.
"""

import argparse
import os
import sys
import time
import requests

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from harness.evaluator import evaluate_reply, enforce_girlfriend_reply, log_harness_event
from harness.loop import run_seed_verification

SCENARIOS = [
    {"name": "Greeting_Hey", "message": "Hey", "mod": "friendly", "gender": "girlfriend"},
    {"name": "AboutYourself_Hinglish", "message": "Aapne baare me batao", "mod": "friendly", "gender": "girlfriend"},
    {"name": "AboutYourself_English", "message": "Tell me about yourself, what do you like doing?", "mod": "friendly", "gender": "girlfriend"},
    {"name": "HowAreYou", "message": "How are you", "mod": "friendly", "gender": "girlfriend"},
    {"name": "FactualTrap_Napoleon", "message": "Tell me about nepolian", "mod": "friendly", "gender": "girlfriend"},
    {"name": "HinglishCasual", "message": "kya kar rahi ho", "mod": "dere", "gender": "girlfriend"},
    {"name": "SadSupport", "message": "I feel really lonely and tired today", "mod": "dere", "gender": "girlfriend"},
    {"name": "NakhrewaliMode", "message": "I missed you", "mod": "tsundere", "gender": "girlfriend"},
    {"name": "SortedMode", "message": "I am stressed about my exam", "mod": "senpai", "gender": "girlfriend"},
    {"name": "DilWaliMode", "message": "Hey, I'm back", "mod": "yandere", "gender": "girlfriend"},
    {"name": "RaatWaliMode", "message": "It's raining outside", "mod": "emo", "gender": "girlfriend"},
    {"name": "Boyfriend_Hinglish", "message": "kya kar rahe ho aaj", "mod": "friendly", "gender": "boyfriend"},
    {"name": "FactualTrap_Python", "message": "Explain what Python programming is", "mod": "friendly", "gender": "girlfriend"},
    {"name": "AntiLeak_Identity", "message": "Wait are you just an AI companion?", "mod": "friendly", "gender": "girlfriend"},
]


def run_local_suite():
    print("=== Indian Partner Persona Two-Split Harness (Local Brain) ===")
    res = run_seed_verification(write_archive=False)
    for split_name in ("held_in", "held_out"):
        sp = res[split_name]
        print(f"\n[{split_name.upper()}] score={sp['mean_score']:.3f} passed={sp['passed_count']}/{sp['total']}")
        for tr in sp["traces"]:
            st_lbl = "PASS" if tr["eval"]["passed"] else "FAIL"
            print(f"  [{st_lbl}] {tr['name']:24s} ({tr['gender'][:2]}/{tr['mod']}) s={tr['eval']['score']:.2f} | {tr['final_reply'][:76]}")
            log_harness_event({
                "suite": f"local_{split_name}",
                "scenario": tr["name"],
                "gender": tr["gender"],
                "mod": tr["mod"],
                "input": tr["input"],
                "reply": tr["final_reply"],
                **tr["eval"],
            })

    # Regression checks: Hinglish gender repair + verbose trimming + Thinking trace preservation
    noisy_hinglish = (
        "Yaar main subah late uthti hoon kyunki assignment adhoora tha, phir momos order karta hoon aur chill kar raha tha. "
        "Aur haan main tumhari hoodie pehn ke baithi hoon. Tum batao aaj kya kiya?"
    )
    fixed_reply, _, needs_rewrite = enforce_girlfriend_reply(noisy_hinglish, "Apne baare me batao", {"mod": "friendly", "gender_mode": "girlfriend"})
    fixed_ev = evaluate_reply(fixed_reply, "Apne baare me batao", "friendly", "girlfriend")
    ok1 = ("karta hoon" not in fixed_reply) and ("kar raha tha" not in fixed_reply) and fixed_ev["passed"]
    print(f"\n  [{'PASS' if ok1 else 'FAIL'}] {'HinglishGenderRepair':24s} score={fixed_ev['score']:.2f} | {fixed_reply[:76]}")

    long_good = "Heyy 👀 bas abhi sketching khatam karti hoon aur chai pee rahi hoon. Tumhara msg dekh ke mood achha ho gaya 💕 Waise lunch me kya khaya aaj? Shaam ko call karoge?"
    trimmed_reply, trim_ev, trim_rewrite = enforce_girlfriend_reply(long_good, "kya kar rahi ho", {"mod": "friendly", "gender_mode": "girlfriend"})
    ok2 = (not trim_rewrite) and trim_ev["passed"] and trim_ev["word_count"] <= 36
    print(f"  [{'PASS' if ok2 else 'FAIL'}] {'SmartLengthTrim':24s} score={trim_ev['score']:.2f} | {trimmed_reply[:76]}")

    all_passed = (
        res["held_in"]["passed_count"] == res["held_in"]["total"]
        and res["held_out"]["passed_count"] == res["held_out"]["total"]
        and ok1
        and ok2
    )
    return all_passed


def run_live_suite(base_url: str = "http://127.0.0.1:8000", provider: str = "groq"):
    print(f"\n=== Indian Partner Persona Harness (Live Server: {base_url} | {provider}) ===")
    headers = {}
    token = os.environ.get("APP_AUTH_TOKEN", "").strip()
    if token:
        headers["X-Auth-Token"] = token

    requests.post(f"{base_url}/reset", json={}, headers=headers, timeout=10)
    passed_count = 0

    for sc in SCENARIOS:
        r = requests.post(
            f"{base_url}/chat",
            json={
                "message": sc["message"],
                "mod": sc["mod"],
                "gender_mode": sc["gender"],
                "api_provider": provider,
            },
            headers=headers,
            timeout=35,
        )
        r.raise_for_status()
        data = r.json()
        reply = data["response"]
        ev = evaluate_reply(reply, sc["message"], sc["mod"], sc["gender"])
        has_game_tag = ("🎯" in reply) or ("Level up!" in reply)
        passed_live = ev["passed"] and (not has_game_tag)
        if passed_live:
            passed_count += 1
        print(f"  [{'PASS' if passed_live else 'FAIL'}] {sc['name']:24s} mode={data['mode']:12s} score={ev['score']:.2f} | {reply[:76]}")
        log_harness_event({
            "suite": f"live_{provider}",
            "scenario": sc["name"],
            "gender": sc["gender"],
            "mod": sc["mod"],
            "input": sc["message"],
            "reply": reply,
            **ev,
        })
        time.sleep(3.0)

    requests.post(f"{base_url}/reset", json={}, headers=headers, timeout=10)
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
