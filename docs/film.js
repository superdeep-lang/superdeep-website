"use strict";
(() => {
  const link = document.querySelector(".film-play");
  const dialog = document.querySelector("#cinema");
  if (!link || !dialog?.showModal) return;
  const video = dialog.querySelector("video");
  const track = video.querySelector("track");
  const play = () => video.play().catch(() => {
    // Native controls remain available if the browser requires a second tap.
  });
  link.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    dialog.showModal();
    if (!video.hasAttribute("src")) {
      // A local file preview cannot fetch sibling captions in every browser.
      track.src = location.protocol === "file:"
        ? URL.createObjectURL(new Blob(["WEBVTT\u000a\u000a00:00:00.100 --> 00:00:03.625\u000a[Mechanical keys clack faster. Return clicks.]\u000aWe used to write every line.\u000a\u000a00:00:03.625 --> 00:00:07.750\u000a[Code fills a wall of terminals.]\u000aNow agents build entire applications.\u000a\u000a00:00:07.750 --> 00:00:11.750\u000a[Glowing emblems fill the horizon.]\u000aBut most programming languages were designed before them.\u000a\u000a00:00:11.750 --> 00:00:15.625\u000aWe still have to teach agents how to build for agents.\u000a[CLI, MCP, schema and verification prompts.]\u000a\u000a00:00:15.625 --> 00:00:17.875\u000aWhat if the language understood?\u000a\u000a00:00:17.875 --> 00:00:20.000\u000a[A flash of gold. The score swells.]\u000aIntroducing Superdeep.\u000a\u000a00:00:20.000 --> 00:00:23.000\u000aA furiously fast programming language\u000afor building agent-native software.\u000a\u000a00:00:23.000 --> 00:00:24.625\u000a[Three clicks.] Faster. Safer. Smarter.\u000a\u000a00:00:24.625 --> 00:00:26.458 line:4%\u000a[Speed, type and memory safety, RAM and threads.]\u000aThat used to be enough.\u000a\u000a00:00:26.458 --> 00:00:29.000\u000a[An arrow shatters the words.]\u000aNow make it agent-native.\u000a\u000a00:00:29.000 --> 00:00:32.000\u000aSystem One. Think fast. For you and your agents.\u000aWrite. Build. Iterate.\u000a\u000a00:00:32.000 --> 00:00:34.250\u000aSystem Two. Think deep. For machine code.\u000aAnalyse. Verify. Validate.\u000a\u000a00:00:34.250 --> 00:00:35.875\u000a[Corner credit. Inspired by Daniel Kahneman’s\u000aThinking, Fast and Slow.]\u000a\u000a00:00:36.000 --> 00:00:37.375\u000aThe draft returns zero.\u000aRange proved. 0 ≤ result ≤ 100.\u000a\u000a00:00:37.375 --> 00:00:40.000\u000a[Error tone.] Test failed.\u000aquota(30) returned 0. Expected 30.\u000a\u000a00:00:40.000 --> 00:00:42.500\u000a[Chime.] Repair verified. quota(30) returns 30.\u000aProof and test passed.\u000a\u000a00:00:42.500 --> 00:00:44.250\u000aWrite at agent speed.\u000aCompile fast. Verify deeply.\u000a\u000a00:00:44.250 --> 00:00:46.000\u000aVerification. Testing. Evals.\u000aBuilt into the language.\u000a\u000a00:00:46.000 --> 00:00:48.375\u000aBuild what you’ve always built.\u000aWebsites. Web apps.\u000a\u000a00:00:48.375 --> 00:00:50.000\u000aAPIs. Databases. Infrastructure.\u000a\u000a00:00:50.000 --> 00:00:51.875\u000a[Three whooshes as a glider flies through gates.]\u000aGames. 3D worlds.\u000a\u000a00:00:51.875 --> 00:00:53.750\u000aAudio. Video.\u000aEven this film takes its timing from Superdeep.\u000a\u000a00:00:53.750 --> 00:00:56.750\u000aBuild the agents.\u000aCoding agents. Browser agents. Agent teams.\u000a\u000a00:00:56.750 --> 00:00:58.650\u000aBuild the tools they use.\u000aOne function. CLI. MCP. A2A. And beyond.\u000a\u000a00:00:58.650 --> 00:01:00.500\u000a[Three chimes.] CLI commands, MCP servers\u000aand A2A operations each return 100 for quota(125).\u000a\u000a00:01:00.500 --> 00:01:03.000\u000aVerify what they build.\u000aProve contracts. Replay failures. Run evals.\u000a\u000a00:01:03.000 --> 00:01:04.460 line:4%\u000a[Three glowing robots.] Agent teams.\u000a\u000a00:01:04.460 --> 00:01:05.920 line:4%\u000a[A page is scanned.] Web crawlers.\u000a\u000a00:01:05.920 --> 00:01:07.380 line:4%\u000a[A cube turns over a stack of lights.] Sandbox managers.\u000a\u000a00:01:07.380 --> 00:01:08.840 line:4%\u000a[A music player pulses.] Creative apps.\u000a\u000a00:01:08.840 --> 00:01:10.480 line:4%\u000a[A glider races toward the sun.] 3D games.\u000a\u000a00:01:10.480 --> 00:01:13.000 line:4%\u000a[Fifty screens come into view.]\u000aYes, you can build these too.\u000a\u000a00:01:13.000 --> 00:01:15.650\u000aWarm compiler check. About 50,000 lines on Apple silicon.\u000aAbout 60% less median time for this check.\u000a\u000a00:01:15.650 --> 00:01:18.000 line:3%\u000a6.31 and 8.32 ms versus 15.74 and 20.64 ms.\u000aWorkload 02 of 41. superdeep-lang.org/benchmarks/\u000a\u000a00:01:18.000 --> 00:01:21.780\u000a[The music falls away. A bowstring draws tight.]\u000aAt agent speed.\u000a\u000a00:01:21.790 --> 00:01:23.830\u000a[A glowing arrow hangs in the drawn bow.]\u000a\u000a00:01:23.840 --> 00:01:29.240\u000a[The string snaps. Drums surge as the arrow\u000ashatters a series of luminous emblems.]\u000a\u000a00:01:29.250 --> 00:01:31.740\u000a[The arrow closes in on a suspended red drop.]\u000a\u000a00:01:31.750 --> 00:01:33.990\u000a[Impact. The drop bursts into a spray of red ink.]\u000a\u000a00:01:34.000 --> 00:01:36.310\u000a[The opening note returns.]\u000aSuperdeep. Compiling Fast and Deep at agent speed.\u000a\u000a00:01:36.320 --> 00:01:38.160 line:3%\u000a[Return key. The word “fun” dances.]\u000aHave fun building agent-native software.\u000a\u000a00:01:38.160 --> 00:01:39.950 line:3%\u000aExperimental alpha. Do not use in production.\u000asuperdeep-lang.org · X and YouTube @superdeep_lang\u000a"], {type:"text/vtt"}))
        : "film/superdeep.en.vtt";
      video.src = link.href;
    }
    play();
  });
  dialog.querySelector(".film-youtube")?.addEventListener("click", () => video.pause());
  dialog.querySelector(".film-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener("close", () => {
    video.pause();
    link.focus({preventScroll:true});
  });
  dialog.querySelectorAll("[data-scene]").forEach(button => {
    button.addEventListener("click", () => {
      video.currentTime = Number(button.dataset.scene);
      play();
    });
  });
  addEventListener("pagehide", () => {
    if (dialog.open) dialog.close();
  });
})();
