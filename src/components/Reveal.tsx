interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  direction?: "up" | "left" | "right" | "none";
}

/** Once faded its children in on scroll, which left large parts of a page blank. They are simply there now. */
const Reveal = ({ children, className }: RevealProps) => <div className={className}>{children}</div>;

export default Reveal;
