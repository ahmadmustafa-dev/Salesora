export function getSafeWorkspacePath(value: string | null) {
  if (value === "/workspace" || value?.startsWith("/workspace/")) return value;
  return "/workspace";
}
