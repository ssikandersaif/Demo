
import { LocalizedText } from "@/components/localized-text";
export default function Loading() {
  return (
    <div role="status" className="p-8 text-muted-foreground"><LocalizedText text={"Loading page…"} /></div>
  );
}
