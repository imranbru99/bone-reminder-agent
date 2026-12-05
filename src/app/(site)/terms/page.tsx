import { Article } from "@/components/shells";

export const metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <Article kicker="Terms" title="How to use this install." lede="Scan Year is a date book for a clinic appointment that already exists.">
      <p>You agree to store dates you are allowed to keep and to keep your password private.</p>
      <p>The software does not book the visit, does not speak for the clinic, and does not provide a clinical opinion.</p>
      <p>Staff may update dates and content. Staff may not edit role permissions and may not delete user accounts.</p>
      <p>The price list on the plans page is descriptive. This page does not create a paid contract by itself.</p>
    </Article>
  );
}
