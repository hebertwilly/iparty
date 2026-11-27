import { cloneElement, isValidElement, useId } from "react";
export default function FormGroup({ label, children, className = "" }) {
  const id = useId();
  const field = isValidElement(children) && ["input", "textarea", "select"].includes(children.type);
  if (field) {
    const fieldId = children.props.id || id;
    return <div className={className}><label htmlFor={fieldId} className="mb-2 block text-xs text-gray-500">{label}</label>{cloneElement(children, {id:fieldId})}</div>;
  }
  return <div className={className} role="group" aria-labelledby={id}><span id={id} className="mb-2 block text-xs text-gray-500">{label}</span>{children}</div>;
}
