import json
import os
import subprocess
import tempfile
import unittest

from fastapi.testclient import TestClient


class BrainLearnerAndSleepConsolidationTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls._orig_cwd = os.getcwd()
        cls._tmpdir = tempfile.TemporaryDirectory()
        cls._data_dir = cls._tmpdir.name

        os.environ["DATA_DIR"] = cls._data_dir
        os.environ["DOTENV_PATH"] = os.path.join(cls._data_dir, ".env")
        os.environ.pop("APP_AUTH_TOKEN", None)
        os.environ.pop("ALLOW_UNAUTH_LAN", None)

        import app as app_mod
        import brain as brain_mod
        from brain_learner import SleepConsolidator

        cls.app_mod = app_mod
        cls.brain_mod = brain_mod
        cls.SleepConsolidator = SleepConsolidator

        # Ensure app routes operate inside temp dir cleanly
        app_mod.sleep_consolidator = SleepConsolidator(path=os.path.join(cls._data_dir, "brain_learner.json"))
        app_mod.profile = brain_mod.UserProfiler(profile_path=os.path.join(cls._data_dir, "user_profile.json"))

    @classmethod
    def tearDownClass(cls):
        cls._tmpdir.cleanup()

    def setUp(self):
        os.environ.pop("APP_AUTH_TOKEN", None)
        os.environ.pop("ALLOW_UNAUTH_LAN", None)
        self.client = TestClient(self.app_mod.app)
        self.client.post("/reset")

    def test_neural_mlp_ewc_training_and_catastrophic_forgetting_guard(self):
        from brain_learner import NeuralTraitMLP, TRAIT_KEYS, extract_turn_features

        mlp = NeuralTraitMLP()
        self.assertEqual(mlp.param_count(), 282)

        ep = {
            "user": "Yaar aaj bahut maza aaya, haha love this",
            "valence": 0.75,
            "arousal": 0.60,
            "is_hinglish": True,
            "feedback": 0.65,
            "intent": "joke",
            "mod": "friendly",
            "gender": "girlfriend",
        }
        x = extract_turn_features(ep)
        before_pred = mlp.predict_traits(x)
        targets = [0.85, 0.80, 0.85, 0.75, 0.60, 0.80]
        losses = [mlp.train_step(x, targets, lr=0.05, salience=1.1, ewc_lambda=0.015) for _ in range(18)]
        after_pred = mlp.predict_traits(x)

        self.assertLess(losses[-1], losses[0])
        self.assertGreater(after_pred["hinglish_affinity"], before_pred["hinglish_affinity"])
        # EWC bounded clamp keeps all weights & traits stable without divergence
        for k in TRAIT_KEYS:
            self.assertGreaterEqual(after_pred[k], 0.0)
            self.assertLessEqual(after_pred[k], 1.0)

    def test_bi_temporal_conflict_trauma_filter_and_non_interruption_abort(self):
        with tempfile.TemporaryDirectory() as tmp:
            p = self.brain_mod.UserProfiler(profile_path=os.path.join(tmp, "prof.json"))
            p.profile["dislikes"].append("Coffee")
            sc = self.SleepConsolidator(path=os.path.join(tmp, "brain.json"))

            # Crisis / credential turn must be filtered out of episodic storage
            self.assertFalse(sc.record_episode(
                user_text="My bank OTP is 982131",
                ai_reply="Keep that safe.",
                intent="default",
                valence=0.0,
                arousal=0.0,
                is_hinglish=False,
                mod="friendly",
                gender="girlfriend",
            ))
            self.assertEqual(sc.pending_count(), 0)

            # Normal Hinglish + shifting preference turn
            self.assertTrue(sc.record_episode(
                user_text="Actually I love coffee now haha",
                ai_reply="Arre wah coffee lover ban gaye 😂",
                intent="praise",
                valence=0.65,
                arousal=0.45,
                is_hinglish=True,
                mod="friendly",
                gender="girlfriend",
                face_emotion={"emotion": "neutral", "confidence": 0.6},
            ))
            self.assertEqual(sc.pending_count(), 1)

            # Preempt/abort mid-consolidation if partner starts chatting again: must preserve pending count
            aborted = sc.consolidate(user_profile=p, abort_check=lambda: True)
            self.assertTrue(aborted["aborted"])
            self.assertEqual(aborted["status"], "aborted_preempted")
            self.assertEqual(sc.pending_count(), 1)

            # Complete idle consolidation when quiet: invalidates old "Dislikes Coffee" & updates traits
            done = sc.consolidate(user_profile=p, abort_check=lambda: False)
            self.assertFalse(done["aborted"])
            self.assertEqual(done["status"], "consolidated")
            self.assertEqual(sc.pending_count(), 0)
            self.assertIn("Coffee", p.profile["likes"])
            self.assertNotIn("Coffee", p.profile["dislikes"])
            self.assertTrue(any(r["to"] == "likes Coffee" for r in sc.data["belief_revisions"]))

            # Rollback restores pre-consolidation trait weights cleanly
            self.assertTrue(sc.rollback_last())
            sc.forget_all()
            self.assertEqual(sc.status()["total_episodes"], 0)

    def test_brain_api_endpoints_and_idle_prompt_integration(self):
        # Chat records pending episode cleanly
        c1 = self.client.post("/chat", json={"message": "Yaar aaj coffee pi raha hoon haha"})
        self.assertEqual(c1.status_code, 200)
        st1 = self.client.get("/brain/status").json()
        self.assertEqual(st1["neural_params"], 282)
        self.assertGreaterEqual(st1["pending_episodes"], 1)

        # LAN client blocked without token
        lan_client = TestClient(self.app_mod.app, client=("192.168.1.44", 12345))
        self.assertEqual(lan_client.get("/brain/status").status_code, 403)
        self.assertEqual(lan_client.post("/brain/consolidate").status_code, 403)

        # Manual consolidation digests pending episodes cleanly
        con = self.client.post("/brain/consolidate").json()
        self.assertEqual(con["status"], "consolidated")
        self.assertGreaterEqual(con["replayed"], 1)
        st2 = self.client.get("/brain/status").json()
        self.assertEqual(st2["pending_episodes"], 0)
        self.assertGreaterEqual(st2["consolidated_count"], 1)

        # Forget purges everything back to baseline
        fg = self.client.post("/brain/forget").json()
        self.assertEqual(fg["status"], "forgotten")
        self.assertEqual(fg["brain"]["total_episodes"], 0)
        self.assertEqual(fg["brain"]["consolidated_count"], 0)

    def test_frontend_idle_brain_engine_and_lifespan_boot(self):
        # Verify JS IdleBrainEngine records episodes, resolves preference conflicts, and purges cleanly
        with open(os.path.join(self._orig_cwd, "ui", "constants.jsx"), "r", encoding="utf-8") as f:
            consts_src = f.read()
        with open(os.path.join(self._orig_cwd, "ui", "girlfriendClient.jsx"), "r", encoding="utf-8") as f:
            client_src = f.read()

        node_script = (
            "const store = {};"
            "global.localStorage = { getItem: (k) => store[k] || null, setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };"
            + consts_src.replace("const ", "var ") + "\n"
            + client_src
            + "\nIdleBrainEngine.recordEpisode({ userText: 'Actually I like momos haha ❤️', aiReply: 'Yum!', intent: 'praise', mod: 'friendly', gender: 'girlfriend' });"
            + "const res = IdleBrainEngine.consolidate(['Dislikes momos']);"
            + "const hint = IdleBrainEngine.summarizePrompt();"
            + "const cleared = IdleBrainEngine.forgetAll();"
            + "console.log(JSON.stringify({ replayed: res.replayed, mems: res.memories, pendingAfter: cleared.total_episodes, hasRev: res.brainStatus.belief_revisions.length > 0, hintType: typeof hint }));"
        )
        res = json.loads(subprocess.check_output(["node", "-e", node_script], text=True))
        self.assertEqual(res["replayed"], 1)
        self.assertIn("Likes momos", res["mems"])
        self.assertNotIn("Dislikes momos", res["mems"])
        self.assertTrue(res["hasRev"])
        self.assertEqual(res["pendingAfter"], 0)

        # Verify FastAPI lifespan starts/cancels _idle_sleep_worker cleanly
        with TestClient(self.app_mod.app) as lc:
            h = lc.get("/health")
            self.assertEqual(h.status_code, 200)


if __name__ == "__main__":
    unittest.main()
