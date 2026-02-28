import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

interface LogModalProps {
    habitName: string;
    target: number;
    targetType?: 'daily' | 'total';
    unit: string;
    options?: string[];
    initialValue: number;
    initialOptions?: string[];
    totalAccumulated?: number;
    color: string;
    onSave: (value: number, options?: string[]) => void;
    onClose: () => void;
}

const LogModal: React.FC<LogModalProps> = ({ habitName, target, targetType, unit, options, initialValue, initialOptions, totalAccumulated, color, onSave, onClose }) => {
    const [value, setValue] = useState(initialValue.toString());
    const [selectedOptions, setSelectedOptions] = useState<string[]>(initialOptions || (options?.length ? [options[0]] : []));

    // Auto-focus the input
    useEffect(() => {
        const input = document.getElementById('log-value-input');
        if (input) input.focus();
    }, []);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        let numValue = 1; // Default to 1 (completed) for non-continuous habits
        if (target > 1) {
            numValue = parseFloat(value);
            if (isNaN(numValue)) return; // Don't submit invalid numbers
        }

        onSave(numValue, selectedOptions.length > 0 ? selectedOptions : undefined);
        onClose();
    };

    const isTotalGoal = targetType === 'total';
    const maxAllowed = isTotalGoal && totalAccumulated !== undefined
        ? Math.max(0, target - (totalAccumulated - initialValue))
        : undefined;
    const isCompletedViewOnly = maxAllowed !== undefined && maxAllowed <= 0 && initialValue <= 0;

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
            background: 'rgba(0, 0, 0, 0.6)', backdropFilter: 'blur(8px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100,
            padding: '20px'
        }}>
            <div className="glass-panel slide-up" style={{ width: '100%', maxWidth: '380px', padding: '32px', borderRadius: '24px', position: 'relative' }}>
                <button
                    onClick={onClose}
                    style={{
                        position: 'absolute', top: '16px', right: '16px', background: 'none',
                        border: 'none', color: 'var(--text-muted)', cursor: 'pointer',
                        display: 'flex', padding: '4px', borderRadius: '50%'
                    }}
                >
                    <X size={20} />
                </button>

                <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '8px', color: 'var(--text-primary)' }}>
                    Log {habitName}
                </h2>

                {target > 1 && (
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '24px' }}>
                        {targetType === 'total' ? 'Total Goal:' : 'Daily Target:'} {target} {unit}
                    </p>
                )}

                {isCompletedViewOnly ? (
                    <div style={{ textAlign: 'center', padding: '24px 0' }}>
                        <p style={{ fontSize: '1.25rem', color: '#10b981', fontWeight: 'bold' }}>Goal Completed! 🎉</p>
                        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '8px' }}>You have successfully reached your total target.</p>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

                        {options && options.length > 0 && (
                            <div style={{ marginBottom: '8px' }}>
                                <label style={{ display: 'block', fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>Selected Variants (Multi-Select)</label>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                    {options.map(opt => {
                                        const isSelected = selectedOptions.includes(opt);
                                        return (
                                            <button
                                                key={opt}
                                                type="button"
                                                onClick={() => {
                                                    setSelectedOptions(prev =>
                                                        prev.includes(opt) ? prev.filter(o => o !== opt) : [...prev, opt]
                                                    );
                                                }}
                                                style={{
                                                    padding: '8px 16px', borderRadius: '20px', fontSize: '0.875rem', fontWeight: '500',
                                                    cursor: 'pointer', transition: 'all 0.2s ease',
                                                    background: isSelected ? color : 'rgba(255,255,255,0.05)',
                                                    color: isSelected ? '#000' : 'var(--text-primary)',
                                                    border: `1px solid ${isSelected ? color : 'var(--border-color)'}`
                                                }}
                                            >
                                                {opt}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {target > 1 && (
                            <div>
                                <div style={{ display: 'flex', alignItems: 'flex-end', gap: '12px' }}>
                                    <input
                                        id="log-value-input"
                                        type="number"
                                        min="0"
                                        max={maxAllowed}
                                        step="any"
                                        value={value}
                                        onChange={(e) => {
                                            let val = e.target.value;
                                            if (val === '') {
                                                setValue('');
                                                return;
                                            }
                                            const num = parseFloat(val);
                                            if (maxAllowed !== undefined && num > maxAllowed) {
                                                setValue(maxAllowed.toString());
                                            } else {
                                                setValue(val);
                                            }
                                        }}
                                        style={{
                                            flex: 1, padding: '12px 16px', borderRadius: '12px',
                                            background: 'rgba(0,0,0,0.3)', border: `2px solid ${color}`,
                                            color: 'white', fontSize: '1.5rem', fontWeight: '600', outline: 'none',
                                            textAlign: 'center'
                                        }}
                                    />
                                    <span style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>{unit}</span>
                                </div>

                                {/* Quick Add Buttons */}
                                <div style={{ display: 'flex', gap: '8px', marginTop: '16px', justifyContent: 'center' }}>
                                    {[0.5, 1, 2, 5].map(increment => (
                                        <button
                                            key={increment}
                                            type="button"
                                            onClick={() => {
                                                const curr = parseFloat(value) || 0;
                                                const next = curr + increment;
                                                setValue(maxAllowed !== undefined ? Math.min(next, maxAllowed).toString() : next.toString());
                                            }}
                                            style={{
                                                background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)',
                                                color: 'var(--text-primary)', padding: '6px 12px', borderRadius: '20px',
                                                fontSize: '0.75rem', cursor: 'pointer', transition: 'all 0.2s'
                                            }}
                                        >
                                            +{increment}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={target > 1 && (value === '' || isNaN(parseFloat(value)))}
                            style={{
                                background: color, color: '#000', border: 'none',
                                padding: '14px', borderRadius: '12px', fontSize: '1rem',
                                fontWeight: '600', cursor: 'pointer', marginTop: '8px'
                            }}
                        >
                            Save Progress
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
};

export default LogModal;
