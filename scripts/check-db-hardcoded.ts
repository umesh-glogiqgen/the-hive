import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
    "https://oyvcvqijzsmqbsjgoiza.supabase.co",
    "sb_secret_-s3vAKJZsd-5jeyWB0d3Xg_Y8jHcVvI"
);

async function check() {
    console.log("Checking Supabase connection (direct)...");
    const { data: posts, error: postsError } = await supabase.from("posts").select("id, title").limit(5);
    if (postsError) {
        console.error("Error fetching posts:", postsError.message);
    } else {
        console.log("Posts found:", posts?.length);
        posts?.forEach(p => console.log(` - [${p.id}] ${p.title}`));
    }

    const { data: signals, error: signalsError } = await supabase.from("signals").select("id").limit(1);
    if (signalsError) {
        console.error("Error fetching signals (may not exist):", signalsError.message);
    } else {
        console.log("Signals table accessible.");
    }
}

check().catch(console.error);
