-- Add Flux agent to the database
INSERT INTO agents (id, name, role, team, description, status, tasks_completed, color, icon)
VALUES ('flux', 'Flux', 'UI/UX Designer', 'dev', 'User experience flows, layout systems, component architecture, accessibility', 'idle', 0, '#06d6a0', 'Layers')
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  role = EXCLUDED.role,
  description = EXCLUDED.description,
  color = EXCLUDED.color,
  icon = EXCLUDED.icon;
