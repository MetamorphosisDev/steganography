
import { useState } from "react";

import Encode from "../components/features/Encode";
import Decode from "../components/features/Decode";

function Home() {
  const [activeTab, setActiveTab] = useState<"encode" | "decode">("encode");

  return (
    <main className="min-h-screen bg-background px-4 py-8 text-foreground sm:px-6 sm:py-10 md:px-10 lg:px-16 xl:px-20">
      <div className="mx-auto w-full max-w-7xl">
        {/* Header */}
        <header className="flex justify-center">
          <h1 className="text-center text-4xl font-medium leading-[1.05] tracking-[-0.07em] sm:text-5xl md:text-6xl lg:text-7xl">
            Steganography

            <span className="mt-1 flex items-center justify-center gap-2 sm:mt-2 sm:gap-3 md:gap-4">
              <span className="text-muted-foreground">Convert</span>
              <span>Images</span>
            </span>
          </h1>
        </header>

        {/* Tabs */}
        <section className="mt-8 flex justify-center sm:mt-10">
          <div className="grid w-full max-w-xs grid-cols-2 gap-1 rounded-lg border border-border bg-card p-1 sm:inline-grid sm:w-auto sm:max-w-none">
            <button
              type="button"
              onClick={() => setActiveTab("encode")}
              aria-pressed={activeTab === "encode"}
              className={`rounded-md px-5 py-2.5 text-sm font-medium transition-all sm:min-w-28 sm:px-7 ${activeTab === "encode"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
            >
              Encode
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("decode")}
              aria-pressed={activeTab === "decode"}
              className={`rounded-md px-5 py-2.5 text-sm font-medium transition-all sm:min-w-28 sm:px-7 ${activeTab === "decode"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
            >
              Decode
            </button>
          </div>
        </section>

        {/* Content */}
        <section className="mt-8 w-full sm:mt-10 lg:mt-12">
          {activeTab === "encode" ? <Encode /> : <Decode />}
        </section>
      </div>
    </main>
  );
}

export default Home;
