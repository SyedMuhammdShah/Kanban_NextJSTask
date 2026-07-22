export function getAvatarUrl(photoURL?: string, name?: string): string {
  if (photoURL && photoURL.trim() && photoURL.startsWith("http")) {
    return photoURL;
  }
  const cleanName = encodeURIComponent((name || "User").trim());
  return `https://ui-avatars.com/api/?name=${cleanName}&background=0058BE&color=ffffff&bold=true`;
}
