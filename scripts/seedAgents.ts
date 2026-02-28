import { createClient } from "@supabase/supabase-js";
import { AGENTS } from "../lib/agents/definitions";
import * as dotenv from "dotenv";
import path from "path";

// Load env vars
dotenv.config({ path: path.join(__dirname, "../.env.local") });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error("Missing Supabase env vars in .env.local");
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function seed() {
    console.log(`Starting seed: ${AGENTS.length} agents...`);

    for (const agent of AGENTS) {
        const { error } = await supabase
            .from("agents")
            .upsert({
                id: agent.id,
                name: agent.name,
                role: agent.role,
                team: agent.team,
                description: agent.description,
                status: agent.status,
                tasks_completed: agent.tasksCompleted,
                current_task_id: agent.currentTaskId,
                color: agent.color,
                icon: agent.icon,
                updated_at: new Date().toISOString()
            }, { onConflict: 'id' });

        if (error) {
            console.error(`Error seeding agent ${agent.id}:`, error.message);
            console.error(`Details:`, error);
        } else {
            console.log(`✓ Seeded ${agent.name} (${agent.id})`);
        }
    }

    console.log("Seed complete!");
}


seed();
