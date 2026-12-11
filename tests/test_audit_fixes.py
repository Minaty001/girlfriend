import os
import tempfile
import unittest

from fastapi.testclient import TestClient


class AuditFixesTestCase(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls._orig_cwd = os.getcwd()
        cls._tmpdir = tempfile.TemporaryDirectory()
        cls._data_dir = cls._tmpdir.name

        os.environ["DATA_DIR"] = cls._data_dir
        os.environ["DOTENV_PATH"] = os.path.join(cls._data_dir, ".env")
        os.environ.pop("APP_AUTH_TOKEN", None)
        os.environ.pop("ALLOW_UNAUTH_LAN", None)

        # Isolate CWD uploads/ and logs inside temp dir
        os.chdir(cls._data_dir)

        import app as app_mod
        import brain as brain_mod
        from memory.lightweight_store import LightweightMemory

        cls.app_mod = app_mod
        cls.brain_mod = brain_mod
        cls.LightweightMemory = LightweightMemory

        # Re-point stateful singletons cleanly into temp directory
        app_mod.DOTENV_PATH = os.environ["DOTENV_PATH"]
        app_mod.STATE_FILE = os.path.join(cls._data_dir, "state.json")
        app_mod.CHAT_HISTORY_FILE = os.path.join(cls._data_dir, "chat_history.json")
        app_mod.LIGHTWEIGHT_MEM_FILE = os.path.join(cls._data_dir, "memories_index.json")
        app_mod.profile = brain_mod.UserProfiler(
            profile_path=os.path.join(cls._data_dir, "user_profile.json")
        )
        app_mod.companion_profile = brain_mod.default_companion_profile()
        app_mod._memory_instance = LightweightMemory(path=app_mod.LIGHTWEIGHT_MEM_FILE)

    @classmethod
    def tearDownClass(cls):
        os.chdir(cls._orig_cwd)
        cls._tmpdir.cleanup()

    def setUp(self):
        os.environ.pop("APP_AUTH_TOKEN", None)
        os.environ.pop("ALLOW_UNAUTH_LAN", None)
        self.app_mod.GROQ_API_KEY = ""
        self.app_mod.OPENROUTER_API_KEY = ""
        self.app_mod.OPENCODE_ZEN_API_KEY = ""
        self.client = TestClient(self.app_mod.app)
        res = self.client.post("/reset")
        self.assertEqual(res.status_code, 200)

    def test_cors_blocks_untrusted_origin_and_allows_localhost(self):
        evil = self.client.options(
            "/health",
            headers={"Origin": "https://evil.com", "Access-Control-Request-Method": "GET"},
        )
        self.assertNotIn("access-control-allow-origin", evil.headers)

        good = self.client.options(
            "/health",
            headers={"Origin": "http://localhost:8000", "Access-Control-Request-Method": "GET"},
        )
        self.assertEqual(good.headers.get("access-control-allow-origin"), "http://localhost:8000")

    def test_lan_and_token_auth_guards_sensitive_endpoints(self):
        lan_client = TestClient(self.app_mod.app, client=("192.168.1.55", 54321))
        for path, body in (("/settings", {}), ("/reset", {}), ("/chat", {"message": "hi"}), ("/gift", {"gift_type": "rose"}), ("/emotion/fer", {"pixels": [0.5] * 2304})):
            self.assertEqual(lan_client.post(path, json=body).status_code, 403, path)
        for path in ("/history", "/profile", "/state", "/providers"):
            self.assertEqual(lan_client.get(path).status_code, 403, path)

        os.environ["APP_AUTH_TOKEN"] = "secret-token-42"
        self.assertEqual(lan_client.get("/history").status_code, 401)
        self.assertEqual(lan_client.post("/chat", json={"message": "hi"}).status_code, 401)
        self.assertEqual(
            lan_client.get("/history", headers={"X-Auth-Token": "wrong"}).status_code, 401
        )
        self.assertEqual(
            lan_client.get("/history", headers={"X-Auth-Token": "secret-token-42"}).status_code, 200
        )
        self.assertEqual(
            lan_client.post("/chat", json={"message": "hi"}, headers={"Authorization": "Bearer secret-token-42"}).status_code, 200
        )

    def test_avatar_upload_validation_and_nosniff(self):
        bad_ext = self.client.post(
            "/profile/avatar",
            files={"file": ("evil.html", b"<script>alert(1)</script>", "text/html")},
        )
        self.assertEqual(bad_ext.status_code, 400)

        fake_jpg = self.client.post(
            "/profile/avatar",
            files={"file": ("avatar.jpg", b"<html>not really jpg</html>", "image/jpeg")},
        )
        self.assertEqual(fake_jpg.status_code, 400)

        oversize = self.client.post(
            "/profile/avatar",
            files={"file": ("big.png", b"\x89PNG\r\n\x1a\n" + (b"0" * (2 * 1024 * 1024 + 32)), "image/png")},
        )
        self.assertEqual(oversize.status_code, 413)

        png_bytes = b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01"
        ok = self.client.post(
            "/profile/avatar",
            files={"file": ("pic.png", png_bytes, "image/png")},
        )
        self.assertEqual(ok.status_code, 200)
        self.assertEqual(ok.json()["avatar_url"], "/uploads/avatar.png")

        fetched = self.client.get("/uploads/avatar.png")
        self.assertEqual(fetched.status_code, 200)
        self.assertTrue(fetched.headers.get("content-type", "").startswith("image/png"))
        self.assertEqual(fetched.headers.get("x-content-type-options"), "nosniff")
        self.assertEqual(self.client.get("/uploads/evil.html").status_code, 404)

    def test_minimal_chat_preserves_saved_settings(self):
        upd = self.client.post(
            "/settings",
            json={
                "user_name": "Arjun",
                "mod": "tsundere",
                "gender_mode": "boyfriend",
                "api_provider": "groq",
            },
        )
        self.assertEqual(upd.status_code, 200)

        # Minimal /chat without mod/user_name/gender_mode must keep saved settings intact
        chat1 = self.client.post("/chat", json={"message": "Hey!"})
        self.assertEqual(chat1.status_code, 200)
        self.assertEqual(chat1.json()["mod"], "tsundere")
        self.assertEqual(self.app_mod.state["user_name"], "Arjun")
        self.assertEqual(self.app_mod.state["gender_mode"], "boyfriend")

        # Generic frontend fallback user_name="User" must not clobber real saved name
        chat2 = self.client.post("/chat", json={"message": "How are you?", "user_name": "User"})
        self.assertEqual(chat2.status_code, 200)
        self.assertEqual(self.app_mod.state["user_name"], "Arjun")

    def test_settings_persist_keys_and_models_to_dotenv(self):
        res = self.client.post(
            "/settings",
            json={
                "api_provider": "groq",
                "groq_model": "allam-2-7b",
                "pollinations_model": "openai",
                "groq_key": "gsk_persisted_test",
            },
        )
        self.assertEqual(res.status_code, 200)
        with open(self.app_mod.DOTENV_PATH, "r", encoding="utf-8") as f:
            raw = f.read()
        self.assertIn("GROQ_MODEL=allam-2-7b", raw)
        self.assertIn("POLLINATIONS_MODEL=openai", raw)
        self.assertIn("API_PROVIDER=groq", raw)
        self.assertIn("GROQ_API_KEY=gsk_persisted_test", raw)

    def test_gift_emoji_mapping_and_validation(self):
        rose = self.client.post("/gift", json={"gift_type": "🌹", "message": "For you"})
        self.assertEqual(rose.status_code, 200)
        self.assertIn("🌹", rose.json()["response"])

        bad = self.client.post("/gift", json={"gift_type": "unknown_item"})
        self.assertEqual(bad.status_code, 400)

    def test_reset_clears_emotion_arc_history(self):
        self.app_mod.GROQ_API_KEY = ""
        self.client.post("/settings", json={"api_provider": "groq"})
        self.client.post("/chat", json={"message": "I am super sad today"})
        self.assertGreater(len(self.app_mod.emotion_engine._arc_history), 0)

        res = self.client.post("/reset")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(len(self.app_mod.emotion_engine._arc_history), 0)

    def test_lightweight_memory_incremental_df_and_eviction(self):
        mem_path = os.path.join(self._data_dir, "mem_test.json")
        mem = self.LightweightMemory(path=mem_path, max_items=3)
        mem.add_memory("I drank coffee today", "Nice!")
        mem.add_memory("Rainy walk in park", "Cozy!")
        mem.add_memory("Spicy momos lunch", "Yum!")
        mem.add_memory("I love sketching", "Cool!")
        self.assertEqual(mem.count(), 3)
        self.assertNotIn("coffee", mem._df)
        self.assertIn("sketching", mem._df)
        hits = mem.retrieve_context("sketching", n_results=2)
        self.assertTrue(any("sketching" in h for h in hits))

    def test_profiler_extracts_multiple_clauses(self):
        profiler = self.brain_mod.UserProfiler(
            profile_path=os.path.join(self._data_dir, "multi_profile.json")
        )
        likes, dislikes = profiler._extract_likes_dislikes(
            "I love coffee and hate Mondays, and I enjoy sketching!"
        )
        self.assertIn("Coffee", likes)
        self.assertIn("Sketching", likes)
        self.assertIn("Mondays", dislikes)

    def test_voice_chat_and_android_speech_wiring(self):
        root_dir = self._orig_cwd
        with open(os.path.join(root_dir, "android", "AndroidManifest.xml"), "r", encoding="utf-8") as f:
            manifest = f.read()
        self.assertIn('android:minSdkVersion="24"', manifest)
        self.assertIn("android.speech.RecognitionService", manifest)
        self.assertIn("android.intent.action.TTS_SERVICE", manifest)

        java_path = os.path.join(root_dir, "android", "src", "com", "sofia", "companion", "MainActivity.java")
        with open(java_path, "r", encoding="utf-8") as f:
            java_src = f.read()
        self.assertIn("EXTRA_CALLING_PACKAGE", java_src)
        self.assertIn("ensureMicPermission", java_src)
        self.assertIn("startNativeListen(final String langTag)", java_src)
        self.assertIn("speechResetNeeded", java_src)
        self.assertIn("2200L", java_src)

        with open(os.path.join(root_dir, "script.js"), "r", encoding="utf-8") as f:
            js_bundle = f.read()
        self.assertIn("startUnifiedSpeechCapture", js_bundle)
        self.assertIn("useChatDictation", js_bundle)
        self.assertIn("tapCallOrb", js_bundle)
        self.assertNotIn("Paused after silence", js_bundle)

    def test_offline_tiny_tts_catalog_and_device_recommender(self):
        import json
        import subprocess

        root_dir = self._orig_cwd
        for rel in (
            "local_tts.js",
            "vendor/tts/ort.wasm.min.js",
            "vendor/tts/piper_phonemize.js",
            "vendor/tts/piper_phonemize.wasm",
        ):
            self.assertTrue(os.path.isfile(os.path.join(root_dir, rel)), f"Missing {rel}")

        with open(os.path.join(root_dir, "script.js"), "r", encoding="utf-8") as f:
            js_bundle = f.read()
        self.assertIn("TinyTtsModal", js_bundle)
        self.assertIn("LocalTinyTTS", js_bundle)

        with open(os.path.join(root_dir, "android", "build_apk.sh"), "r", encoding="utf-8") as f:
            build_sh = f.read()
        self.assertIn("local_tts.js", build_sh)
        self.assertIn("vendor/tts", build_sh)

        node_script = (
            "const fs = require('fs'), vm = require('vm'), path = require('path');"
            "const ctx = { window: {}, navigator: { hardwareConcurrency: 4, deviceMemory: 4, userAgent: 'Android' } };"
            "ctx.window = ctx;"
            "vm.createContext(ctx);"
            f"vm.runInContext(fs.readFileSync({json.dumps(os.path.join(root_dir, 'local_tts.js'))}, 'utf8'), ctx);"
            "const T = ctx.LocalTinyTTS;"
            "const low = T.recommendVoices({ genderMode: 'girlfriend', speechLang: 'en-IN', deviceProfile: { ramGB: 2, cores: 2, wasmSimd: false } });"
            "const hiF = T.recommendVoices({ genderMode: 'girlfriend', speechLang: 'hi-IN', deviceProfile: { ramGB: 4, cores: 4, wasmSimd: true } });"
            "const hiM = T.recommendVoices({ genderMode: 'boyfriend', speechLang: 'en-IN', deviceProfile: { ramGB: 4, cores: 4, wasmSimd: true } });"
            "const hd = T.recommendVoices({ genderMode: 'girlfriend', speechLang: 'en-US', deviceProfile: { ramGB: 8, cores: 8, wasmSimd: true } });"
            "const devText = T.hinglishToDevanagari('Main tumse pyaar karti hoon');"
            "console.log(JSON.stringify({ count: T.CATALOG.length, langs: [...new Set(T.CATALOG.map(v => v.lang))], low: low.bestMatch.id, hiF: hiF.bestMatch.id, hiM: hiM.bestMatch.id, hd: hd.bestMatch.id, devText }));"
        )
        out = subprocess.check_output(["node", "-e", node_script], text=True)
        res = json.loads(out)
        self.assertEqual(res["count"], 6)
        self.assertCountEqual(res["langs"], ["en_US", "hi_IN", "en_GB"])
        self.assertEqual(res["low"], "en-amy-low")
        self.assertEqual(res["hiF"], "hi-priyamvada-med")
        self.assertEqual(res["hiM"], "hi-rohan-med")
        self.assertEqual(res["hd"], "en-lessac-high")
        self.assertRegex(res["devText"], r"[\u0900-\u097F]")

    def test_fer_scan_engine_and_camera_fixes(self):
        import json
        import subprocess
        from emotion.fer_model import FEREmotionClassifier

        root_dir = self._orig_cwd
        clf = FEREmotionClassifier(os.path.join(root_dir, "models", "fer_weights.json"))
        self.assertTrue(clf.is_ready())

        with open(os.path.join(root_dir, "script.js"), "r", encoding="utf-8") as f:
            js_bundle = f.read()
        self.assertIn("predictMultiView", js_bundle)
        self.assertIn("liveScanActive", js_bundle)
        self.assertIn("toggleCameraFacing", js_bundle)
        self.assertIn('capture: "user"', js_bundle)

        # Verify pure-JS FEREngine contrast normalization, flip symmetry, and weights inference in Node
        with open(os.path.join(root_dir, "models", "fer_weights.json"), "r", encoding="utf-8") as f:
            weights_json = f.read()

        node_script = (
            "const fs = require('fs'), vm = require('vm');"
            "const ctx = { window: {}, Float32Array, Int8Array, Math, Object, Array };"
            "ctx.window = ctx;"
            "vm.createContext(ctx);"
            f"vm.runInContext(fs.readFileSync({json.dumps(os.path.join(root_dir, 'fer_inference.js'))}, 'utf8'), ctx);"
            f"const raw = {weights_json};"
            "const model = {"
            "  labels: raw.labels,"
            "  inDim: raw.in_dim,"
            "  hidDim: raw.hid_dim,"
            "  mean: raw.feat_mean,"
            "  std: raw.feat_std,"
            "  w1Int8: raw.w1_b64 ? (() => { const b = Buffer.from(raw.w1_b64, 'base64'); const o = new Int8Array(b.length); for (let i=0;i<b.length;i++) o[i] = b[i] > 127 ? b[i]-256 : b[i]; return o; })() : null,"
            "  w1Scale: raw.w1_scale || 1.0,"
            "  w1: raw.w1 || null,"
            "  b1: raw.b1, w2: raw.w2, b2: raw.b2"
            "};"
            "const gray = new Float32Array(2304);"
            "for (let y=0; y<48; y++) for (let x=0; x<48; x++) gray[y*48+x] = 0.25 + 0.3 * Math.sin(x/6) * Math.cos(y/8);"
            "const norm = ctx.FEREngine.normalizeContrast48(gray);"
            "const flip = ctx.FEREngine.flipHorizontal48(norm);"
            "const pred = ctx.FEREngine.predictGrayscale48(norm, model);"
            "console.log(JSON.stringify({ emotion: pred.emotion, confidence: pred.confidence, flipDiff: Math.abs(flip[0] - norm[47]), normLen: norm.length }));"
        )
        out = subprocess.check_output(["node", "-e", node_script], text=True)
        res = json.loads(out)
        self.assertEqual(res["normLen"], 2304)
        self.assertAlmostEqual(res["flipDiff"], 0.0, places=5)
        self.assertIn(res["emotion"], ["angry", "disgusted", "fearful", "happy", "neutral", "sad", "surprised"])
        self.assertGreater(res["confidence"], 0.0)

    def test_settings_clearing_companion_xss_and_android_tts_hygiene(self):
        import re
        import subprocess
        import json

        # 1. API keys can be set, whitespace-trimmed, and cleared cleanly; mood_state syncs
        r1 = self.client.post("/settings", json={"groq_key": "  gsk_trim_me  ", "mood_state": "Hyper", "response_style": "teasing"})
        self.assertEqual(r1.status_code, 200)
        self.assertEqual(self.app_mod.GROQ_API_KEY, "gsk_trim_me")
        st = self.client.get("/state").json()
        self.assertEqual(st["mood_state"], "Hyper")
        self.assertEqual(st["response_style"], "teasing")

        r2 = self.client.post("/settings", json={"groq_key": ""})
        self.assertEqual(r2.status_code, 200)
        self.assertEqual(self.app_mod.GROQ_API_KEY, "")

        # 2. Companion profile rejects javascript:/http: avatar URIs
        bad_av = self.client.put("/profile/companion", json={"avatar": "javascript:alert(1)"})
        self.assertEqual(bad_av.status_code, 400)
        ok_av = self.client.put("/profile/companion", json={"name": "  Aria  ", "avatar": "/sofia_avatar.jpg"})
        self.assertEqual(ok_av.status_code, 200)

        # 3. Voice bridge / Android 7 ES2020-free hygiene / Hinglish word map safety
        root_dir = self._orig_cwd
        for fname in ("local_ai.js", "local_tts.js", "fer_inference.js"):
            with open(os.path.join(root_dir, fname), "r", encoding="utf-8") as f:
                src = f.read()
            self.assertIsNone(re.search(r"\?\.|\?\?|\b0n\b", src), f"ES2020 syntax in {fname}")

        with open(os.path.join(root_dir, "android", "src", "com", "sofia", "companion", "MainActivity.java"), "r", encoding="utf-8") as f:
            java_src = f.read()
        self.assertIn("MIXED_CONTENT_COMPATIBILITY_MODE", java_src)
        self.assertIn("public String startNativeListen(final String langTag)", java_src)

        node_tts = (
            "const fs = require('fs'), vm = require('vm');"
            "const ctx = { window: {}, navigator: { hardwareConcurrency: 4 }, Math, Object, Array };"
            "ctx.window = ctx; vm.createContext(ctx);"
            f"vm.runInContext(fs.readFileSync({json.dumps(os.path.join(root_dir, 'local_tts.js'))}, 'utf8'), ctx);"
            "console.log(JSON.stringify({ en: ctx.LocalTinyTTS.hinglishToDevanagari('Tell me how are you to me'), hi: ctx.LocalTinyTTS.hinglishToDevanagari('Mein arre toh') }));"
        )
        tts_res = json.loads(subprocess.check_output(["node", "-e", node_tts], text=True))
        self.assertEqual(tts_res["en"], "Tell me how are you to me")
        self.assertNotIn("me", tts_res["hi"])


if __name__ == "__main__":
    unittest.main()
