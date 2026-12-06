import { PostCard } from "./blog/post-card";

interface HeroCardProps {
  title: string;
  href: string;
  imageSrc: string;
  backdrop?: string | null;
}

export default function HeroCard({ title, href, imageSrc, backdrop }: HeroCardProps) {
  return <PostCard href={href} title={title} imageSrc={imageSrc} backdrop={backdrop} variant="hero" priority />;
}
