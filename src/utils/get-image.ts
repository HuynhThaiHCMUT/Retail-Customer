export default function getImageUrl(name: string) {
  const baseUrl = import.meta.env.VITE_PUBLIC_SERVER_HOST || "";
  return `${baseUrl}/pictures/${name}`
}
