'use client'

type CheckboxProps = {
    label: string;
    checked: boolean;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
};

export default function Checkbox({label, checked, onChange
}: CheckboxProps) {
    return (
        <div className="flex gap-2">
            <label className="flex items-center gap-2">{label}</label>
            <input
                type="checkbox"
                checked={checked}
                onChange={onChange}
            />
        </div>
    );
}