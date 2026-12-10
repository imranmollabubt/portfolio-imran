"use client";
import { FieldGroup, Field } from "./Fields";
import { useEditor, SaveBar } from "./useSave";
import { saveDocument } from "@/app/admin/actions";

// Edits one settings document: an object (site settings, privacy) or a list (skills, services…).
export default function DocumentEditor({ docKey, initial, fields, list, intro }) {
  const ed = useEditor(initial, (v) => saveDocument(docKey, v));
  return (
    <>
      {intro ? <p className="a-intro">{intro}</p> : null}
      <div className="a-card a-doc">
        {list ? <Field field={{ ...list, name: "items", label: "", type: "list" }} value={ed.value} onChange={ed.setValue} /> : <FieldGroup fields={fields} value={ed.value} onChange={ed.setValue} />}
      </div>
      <SaveBar dirty={ed.dirty} busy={ed.busy} status={ed.status} onSave={ed.save} />
    </>
  );
}
