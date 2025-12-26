import React from 'react';
import { X } from 'lucide-react';

export const Button = ({ 
    children, 
    variant = 'primary', 
    size = 'default',
    className = '', 
    ...props 
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { 
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive',
    size?: 'default' | 'sm' | 'lg' | 'icon'
}) => {
    const base = "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50";
    const variants = {
        primary: "bg-sky-600 text-white hover:bg-sky-700 shadow-sm",
        secondary: "bg-slate-100 text-slate-900 hover:bg-slate-200",
        outline: "border border-slate-200 bg-transparent shadow-sm hover:bg-slate-100 text-slate-900",
        ghost: "hover:bg-slate-100 hover:text-slate-900",
        destructive: "bg-red-500 text-white hover:bg-red-600"
    };
    const sizes = {
        default: "h-9 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-10 rounded-md px-8",
        icon: "h-9 w-9"
    };
    return <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>{children}</button>;
};

export const Badge = ({ children, variant = 'default', className = '' }: { children?: React.ReactNode, variant?: 'default' | 'secondary' | 'destructive' | 'outline', className?: string }) => {
    const variants = {
        default: "bg-sky-100 text-sky-800",
        secondary: "bg-slate-100 text-slate-800",
        destructive: "bg-red-100 text-red-800",
        outline: "text-slate-950 border border-slate-200"
    };
    return <div className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${variants[variant]} ${className}`}>{children}</div>;
};

export const Select = ({ label, value, onChange, options, placeholder = "Select..." }: { label?: string, value: string, onChange: (val: string) => void, options: { value: string, label: string }[], placeholder?: string }) => (
    <div className="space-y-2">
        {label && <label className="text-sm font-medium text-slate-700">{label}</label>}
        <select
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="flex h-9 w-full rounded-md border border-slate-200 bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-sky-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
            <option value="">{placeholder}</option>
            {options.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
        </select>
    </div>
);

export const Input = ({ label, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label?: string }) => (
    <div className="space-y-2">
        {label && <label className="text-sm font-medium text-slate-700">{label}</label>}
        <input className="flex h-9 w-full rounded-md border border-slate-200 bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-sky-500 disabled:cursor-not-allowed disabled:opacity-50" {...props} />
    </div>
);

export const Modal = ({ isOpen, onClose, title, children }: { isOpen: boolean, onClose: () => void, title: string, children?: React.ReactNode }) => {
    if (!isOpen) return null;
    return (
        <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-200 sm:p-4">
            {/* Mobile: Full screen. Desktop: Centered card */}
            <div className="relative w-full h-full sm:h-auto max-h-[100dvh] sm:max-h-[90vh] sm:max-w-lg bg-white shadow-xl flex flex-col sm:rounded-lg overflow-hidden transition-all">
                <div className="flex justify-between items-center p-4 border-b border-slate-100 flex-shrink-0 bg-white z-10">
                    <h2 className="text-lg font-bold text-slate-900">{title}</h2>
                    <button onClick={onClose} className="p-3 sm:p-2 hover:bg-slate-100 rounded-full transition-colors active:bg-slate-200">
                        <X className="w-6 h-6 text-slate-500" />
                    </button>
                </div>
                <div className="p-4 sm:p-6 overflow-y-auto flex-1">
                    {children}
                </div>
            </div>
        </div>
    );
};

export const Card = ({ children, className = '', ...props }: React.HTMLAttributes<HTMLDivElement>) => (
    <div className={`rounded-xl border border-slate-200 bg-white text-slate-950 shadow-sm ${className}`} {...props}>
        {children}
    </div>
);

export const CardHeader = ({ children, className = '', ...props }: React.HTMLAttributes<HTMLDivElement>) => (
    <div className={`flex flex-col space-y-1.5 p-6 ${className}`} {...props}>{children}</div>
);

export const CardTitle = ({ children, className = '', ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h3 className={`font-semibold leading-none tracking-tight ${className}`} {...props}>{children}</h3>
);

export const CardContent = ({ children, className = '', ...props }: React.HTMLAttributes<HTMLDivElement>) => (
    <div className={`p-6 pt-0 ${className}`} {...props}>{children}</div>
);