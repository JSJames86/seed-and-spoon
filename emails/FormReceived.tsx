import { Heading, Text } from "@react-email/components";
import Layout, { s } from "./components/Layout";

export interface FormReceivedProps {
  firstName?: string;
  preview?: string;
  /** What we received and what happens next, one paragraph each. */
  paragraphs?: string[];
}

/** Short "we received it" note for public forms. Makes no promise about approval or timing. */
export default function FormReceived({
  firstName,
  preview = "We received your form.",
  paragraphs = [],
}: FormReceivedProps = {}) {
  return (
    <Layout preview={preview}>
      <Heading style={s.h1}>Thank you{firstName ? `, ${firstName}` : ""}</Heading>
      {paragraphs.map((p, i) => (
        <Text key={i} style={s.p}>
          {p}
        </Text>
      ))}
      <Text style={s.p}>
        Questions in the meantime? Email{" "}
        <a href="mailto:hello@seedandspoon.org" style={s.link}>
          hello@seedandspoon.org
        </a>
        .
      </Text>
      <Text style={s.p}>
        With gratitude,
        <br />
        The Seed &amp; Spoon team
      </Text>
    </Layout>
  );
}
