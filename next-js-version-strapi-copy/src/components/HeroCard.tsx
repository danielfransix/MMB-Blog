import { PostCard } from "./blog/post-card";

interface HeroCardProps {
  title: string;
  href: string;
  imageSrc: string;
}

export default function HeroCard({ title, href, imageSrc }: HeroCardProps) {
  return <PostCard href={href} title={title} imageSrc={imageSrc} variant="hero" priority />;
}
