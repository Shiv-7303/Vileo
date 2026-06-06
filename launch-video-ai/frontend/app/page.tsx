"use client";

import { useState, useEffect, useRef } from "react";

type JobStatus = "idle" | "crawling" | "analyzing" | "storyboard" | "voice" | "rendering" | "muxing" | "done" | "error";

interface StepConfig {
  id: JobStatus;
  label: string;
  description: string;
  emoji: string;
}

const PIPELINE_STEPS: StepConfig[] = [
  { id: "crawling", label: "Crawling Website", description: "Extracting headings, copy, and capturing a high-res screenshot...", emoji: "🕷️" },
  { id: "analyzing", label: "Analyzing Positioning", description: "AI is understanding the target audience, tone, and positioning...", emoji: "🧠" },
  { id: "storyboard", label: "Creating Storyboard", description: "Writing narrative scripts and staging 4 premium scenes...", emoji: "🎬" },
  { id: "voice", label: "Synthesizing AI Voiceover", description: "Generating professional, calm Linear-style narration...", emoji: "🎙️" },
  { id: "rendering", label: "Rendering Video Layers", description: "Compositing visual assets and typography in Remotion...", emoji: "⚙️" },
  { id: "muxing", label: "Final Muxing & Output", description: "Blending voiceover, audio track, and video frames with FFmpeg...", emoji: "🎞️" },
];

export default function Home() {
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState<JobStatus>("idle");
  const [currentStep, setCurrentStep] = useState<JobStatus>("idle");
  const [jobId, setJobId] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Stop polling on unmount
  useEffect(() => {
    return () => {
      if (pollingIntervalRef.current) clearInterval(pollingIntervalRef.current);
    };
  }, []);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;

    // Reset state
    setStatus("crawling");
    setCurrentStep("crawling");
    setVideoUrl(null);
    setErrorMsg(null);
    setJobId(null);

    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

    try {
      const response = await fetch(`${backendUrl}/api/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to start video generation");
      }

      const data = await response.json();
      setJobId(data.job_id);

      // Start polling
      startPolling(data.job_id);
    } catch (err: any) {
      console.error(err);
      setStatus("error");
      setErrorMsg(err.message || "An unexpected error occurred.");
    }
  };

  const startPolling = (id: string) => {
    if (pollingIntervalRef.current) clearInterval(pollingIntervalRef.current);

    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

    pollingIntervalRef.current = setInterval(async () => {
      try {
        const res = await fetch(`${backendUrl}/api/status/${id}`);
        if (!res.ok) {
          throw new Error("Failed to check job status");
        }

        const data = await res.json();
        const jobStatus: JobStatus = data.status;

        if (jobStatus === "done") {
          if (pollingIntervalRef.current) clearInterval(pollingIntervalRef.current);
          setStatus("done");
          setCurrentStep("done");
          setVideoUrl(`${backendUrl}${data.video_url}`);
        } else if (jobStatus === "error") {
          if (pollingIntervalRef.current) clearInterval(pollingIntervalRef.current);
          setStatus("error");
          setErrorMsg(data.message || "Pipeline failed during processing.");
        } else {
          setStatus(jobStatus);
          setCurrentStep(jobStatus);
        }
      } catch (err: any) {
        console.error(err);
        if (pollingIntervalRef.current) clearInterval(pollingIntervalRef.current);
        setStatus("error");
        setErrorMsg("Failed to communicate with the server while rendering.");
      }
    }, 3000);
  };

  const getStepIndex = (stepId: JobStatus) => {
    return PIPELINE_STEPS.findIndex((s) => s.id === stepId);
  };

  const getStepStatus = (stepId: JobStatus) => {
    if (status === "done") return "completed";
    if (status === "error") {
      const failedIdx = getStepIndex(currentStep);
      const stepIdx = getStepIndex(stepId);
      if (stepIdx < failedIdx) return "completed";
      if (stepIdx === failedIdx) return "failed";
      return "pending";
    }

    const currentIdx = getStepIndex(currentStep);
    const stepIdx = getStepIndex(stepId);

    if (stepIdx < currentIdx) return "completed";
    if (stepIdx === currentIdx) return "active";
    return "pending";
  };

  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-[#070709] text-white font-sans flex flex-col justify-between selection:bg-indigo-500/30 selection:text-indigo-200">
      
      {/* Background Gradients & Grid Lines */}
      <div className="absolute inset-0 z-0 bg-[linear-gradient(to_right,#0c0c14_1px,transparent_1px),linear-gradient(to_bottom,#0c0c14_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-70" />
      
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none z-0" />
      <div className="absolute top-[30%] right-[10%] w-[300px] h-[300px] bg-purple-500/5 rounded-full blur-[100px] pointer-events-none z-0" />

      {/* Header */}
      <header className="relative z-10 max-w-5xl mx-auto w-full px-6 pt-8 pb-4 flex items-center justify-between border-b border-white/[0.04]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </div>
          <span className="font-semibold text-lg tracking-tight bg-gradient-to-r from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent">
            LaunchVideo.ai
          </span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-xs bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 px-3 py-1 rounded-full font-medium tracking-wide">
            Linear Style MVP
          </span>
        </div>
      </header>

      {/* Hero Content / Input & Process */}
      <section className="relative z-10 flex-1 max-w-4xl mx-auto w-full px-6 py-12 flex flex-col items-center justify-center gap-12">
        
        {/* Intro */}
        {status === "idle" && (
          <div className="text-center space-y-4 max-w-2xl">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white leading-[1.15]">
              Turn any SaaS landing page into a{" "}
              <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                premium launch video
              </span>
            </h1>
            <p className="text-zinc-400 text-base md:text-lg max-w-xl mx-auto font-light leading-relaxed">
              Enter your product URL. We crawl, write a storyboard, record voiceovers, and compile a beautiful cinematic trailer in seconds.
            </p>
          </div>
        )}

        {/* Input Card */}
        {status === "idle" && (
          <div className="w-full max-w-xl p-1 rounded-2xl bg-gradient-to-b from-white/[0.08] to-white/[0.01] border border-white/[0.06] shadow-2xl backdrop-blur-md">
            <form onSubmit={handleGenerate} className="flex flex-col sm:flex-row gap-2.5 p-2 bg-[#09090b]/90 rounded-[14px]">
              <input
                type="url"
                required
                placeholder="https://yourproduct.com"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="flex-1 px-4 py-3 bg-transparent text-sm text-white placeholder-zinc-500 focus:outline-none focus:ring-0 w-full"
              />
              <button
                type="submit"
                className="px-6 py-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-sm font-semibold transition-all duration-200 shadow-md shadow-indigo-600/20 hover:shadow-indigo-600/30 flex items-center justify-center gap-2"
              >
                <span>Generate Video</span>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 5l7 7-7 7M5 5l7 7-7 7" />
                </svg>
              </button>
            </form>
          </div>
        )}

        {/* Processing State */}
        {status !== "idle" && status !== "done" && status !== "error" && (
          <div className="w-full max-w-xl bg-zinc-950/80 border border-white/[0.05] rounded-2xl p-6 md:p-8 backdrop-blur-lg shadow-2xl space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-white/[0.04]">
              <div className="space-y-1">
                <h3 className="font-semibold text-lg">Generating Video</h3>
                <p className="text-zinc-500 text-xs font-light">Analyzing {url}</p>
              </div>
              <div className="relative flex items-center justify-center">
                <div className="w-6 h-6 border-2 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
              </div>
            </div>

            {/* Steps Timeline */}
            <div className="space-y-5">
              {PIPELINE_STEPS.map((step) => {
                const stepStatus = getStepStatus(step.id);
                return (
                  <div key={step.id} className="flex gap-4 items-start group transition-all duration-200">
                    <div className="relative mt-1">
                      {stepStatus === "completed" && (
                        <div className="w-5 h-5 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-[10px] text-emerald-400">
                          ✓
                        </div>
                      )}
                      {stepStatus === "active" && (
                        <div className="relative w-5 h-5 flex items-center justify-center">
                          <span className="absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-20 animate-ping" />
                          <div className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                        </div>
                      )}
                      {stepStatus === "pending" && (
                        <div className="w-5 h-5 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-[10px] text-zinc-500" />
                      )}
                      {stepStatus === "failed" && (
                        <div className="w-5 h-5 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center text-[10px] text-red-400">
                          ✗
                        </div>
                      )}
                    </div>

                    <div className="flex-1 space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-medium">{step.emoji} {step.label}</span>
                        {stepStatus === "active" && (
                          <span className="text-[10px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-1.5 py-0.5 rounded font-mono uppercase tracking-wider animate-pulse">
                            Processing
                          </span>
                        )}
                      </div>
                      {stepStatus === "active" && (
                        <p className="text-xs text-zinc-400 font-light leading-relaxed animate-fade-in">
                          {step.description}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Done / Video Player State */}
        {status === "done" && videoUrl && (
          <div className="w-full max-w-2xl bg-zinc-950/80 border border-white/[0.05] rounded-2xl p-6 md:p-8 backdrop-blur-lg shadow-2xl space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-white/[0.04]">
              <div className="space-y-1">
                <h3 className="font-semibold text-lg">Your Video is Ready!</h3>
                <p className="text-zinc-500 text-xs font-light">Successfully processed {url}</p>
              </div>
              <button
                onClick={() => {
                  setStatus("idle");
                  setUrl("");
                  setVideoUrl(null);
                }}
                className="text-xs text-zinc-400 hover:text-white border border-white/[0.08] hover:bg-white/[0.04] px-3.5 py-1.5 rounded-lg transition-all"
              >
                Generate Another
              </button>
            </div>

            {/* Video container */}
            <div className="relative aspect-video w-full rounded-lg overflow-hidden border border-white/[0.08] bg-black shadow-inner">
              <video
                src={videoUrl}
                controls
                autoPlay
                className="w-full h-full object-contain"
              />
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3">
              <a
                href={videoUrl}
                download="launch-video.mp4"
                className="flex-1 py-3 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-sm font-semibold transition-all text-center flex items-center justify-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Download MP4 Video
              </a>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(videoUrl);
                  alert("Link copied to clipboard!");
                }}
                className="py-3 px-5 rounded-lg border border-white/[0.08] hover:bg-white/[0.04] text-sm font-semibold transition-all flex items-center justify-center gap-2 text-zinc-300 hover:text-white"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                </svg>
                Copy Share Link
              </button>
            </div>
          </div>
        )}

        {/* Error State */}
        {status === "error" && (
          <div className="w-full max-w-xl bg-zinc-950/80 border border-red-500/20 rounded-2xl p-6 md:p-8 backdrop-blur-lg shadow-2xl space-y-6 text-center">
            <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-500 text-xl mx-auto">
              ✗
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold text-lg text-white">Generation Failed</h3>
              <p className="text-sm text-red-400/80 font-light leading-relaxed max-w-md mx-auto">
                {errorMsg || "An error occurred while running the pipeline. Please check the URL and try again."}
              </p>
            </div>
            <button
              onClick={() => setStatus("idle")}
              className="py-2.5 px-6 rounded-lg bg-zinc-900 border border-white/[0.08] hover:bg-zinc-800 text-sm font-semibold transition-all inline-flex items-center gap-2"
            >
              <span>Try Again</span>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 8H17" />
              </svg>
            </button>
          </div>
        )}

      </section>

      {/* Footer */}
      <footer className="relative z-10 max-w-5xl mx-auto w-full px-6 py-6 flex flex-col sm:flex-row items-center justify-between text-zinc-500 text-xs border-t border-white/[0.04] gap-4">
        <span>© 2026 LaunchVideo.ai. All rights reserved.</span>
        <div className="flex gap-4">
          <span className="hover:text-zinc-400 transition-colors cursor-pointer">Terms of Service</span>
          <span className="hover:text-zinc-400 transition-colors cursor-pointer">Privacy Policy</span>
        </div>
      </footer>
    </main>
  );
}
