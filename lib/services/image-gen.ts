// Image generation — 100% FREE, UNLIMITED, no API key
// Load-balanced across MULTIPLE providers to handle 20+ concurrent agents

// Provider rotation index (rotates between all available APIs)
let providerIndex = 0;

// Provider list with working free APIs
const PROVIDERS = [
  {
    name: "Pollinations.ai",
    generate: async (prompt: string, width: number, height: number) => {
      const encoded = encodeURIComponent(prompt);
      const seed = Math.floor(Math.random() * 999999);
      return `https://image.pollinations.ai/prompt/${encoded}?width=${width}&height=${height}&nologo=true&seed=${seed}`;
    },
  },
  {
    name: "api.airforce (flux-2-dev)",
    generate: async (prompt: string, width: number, height: number) => {
      const res = await fetch("https://api.airforce/v1/images/generations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "flux-2-dev",
          prompt,
          size: `${width}x${height}`
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      return data?.data?.[0]?.url;
    },
  },
  {
    name: "api.airforce (imagen-4)",
    generate: async (prompt: string, width: number, height: number) => {
      const res = await fetch("https://api.airforce/v1/images/generations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "imagen-4",
          prompt,
          size: `${width}x${height}`
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      return data?.data?.[0]?.url;
    },
  },
  {
    name: "api.airforce (z-image)",
    generate: async (prompt: string, width: number, height: number) => {
      const res = await fetch("https://api.airforce/v1/images/generations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "z-image",
          prompt,
          size: `${width}x${height}`
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      return data?.data?.[0]?.url;
    },
  },
];

export async function generateImage(prompt: string, width = 1024, height = 1024): Promise<string> {
  const fullPrompt = `${prompt.slice(0, 500)}, masterpiece, 8k, ultra detailed, sharp focus, professional quality, no text, no words, no letters`;

  // Round-robin: rotate through providers to distribute load
  const startIndex = providerIndex;

  for (let attempt = 0; attempt < PROVIDERS.length; attempt++) {
    const currentIndex = (startIndex + attempt) % PROVIDERS.length;
    const provider = PROVIDERS[currentIndex];

    try {
      console.log(`Trying ${provider.name}...`);
      const url = await provider.generate(fullPrompt, width, height);

      if (url) {
        console.log(`✓ Image generated via ${provider.name}`);
        // Move to next provider for next request (load balancing)
        providerIndex = (currentIndex + 1) % PROVIDERS.length;
        return url;
      }
    } catch (err) {
      console.error(`✗ ${provider.name} failed:`, err instanceof Error ? err.message : "unknown");
      continue;
    }
  }

  // All providers failed — return placeholder
  console.error("All image providers failed, using placeholder");
  return `https://placehold.co/${width}x${height}/1a1a2e/e94560?text=AI+Generated&font=montserrat`;
}
