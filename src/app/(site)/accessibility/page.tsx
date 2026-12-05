import { Article } from "@/components/shells";

export const metadata = { title: "Accessibility" };

export default function AccessPage() {
  return (
    <Article
      kicker="Access"
      title="Stone and white, with text on every status."
      lede="The palette is stone and white. Status is never color alone. Each pill also has a word."
    >
      <ul>
        <li>A skip link jumps to the main content.</li>
        <li>Form fields have visible labels.</li>
        <li>Focus is a stone outline you can see with a keyboard.</li>
        <li>The theme control switches between stone light and stone dark and keeps the choice in this browser.</li>
        <li>Motion is limited when the browser asks for reduced motion.</li>
        <li>The question card can be printed without the side navigation.</li>
      </ul>
      <p>If a page is hard to use, send a note from the contact form and name the page.</p>
    </Article>
  );
}
