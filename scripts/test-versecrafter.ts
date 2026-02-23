import { isVerseCrafterRunning, generateVideo4D } from "../lib/services/versecrafter-service";

async function test() {
    console.log("Checking VerseCrafter health...");
    const running = await isVerseCrafterRunning();
    console.log("Running:", running);

    if (running) {
        console.log("Attempting test generation (dolly_in)...");
        const result = await generateVideo4D({
            imageUrl: "https://image.pollinations.ai/prompt/a%20futuristic%20ai%20office?width=1280&height=720&model=flux",
            prompt: "A cinematic reveal of the AI office",
            cameraPreset: "dolly_in",
        });
        console.log("Result:", result);
    } else {
        console.log("VerseCrafter not running. Skipping generation test.");
    }
}

test().catch(console.error);
