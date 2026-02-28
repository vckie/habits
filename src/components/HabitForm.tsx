import React, { useState } from 'react';
import { X, Plus } from 'lucide-react';

import type { Habit } from '../types';

interface HabitFormProps {
    habitToEdit?: Habit;
    onAdd: (name: string, emoji: string, color: string, weightage: number, target?: number, unit?: string, options?: string[], targetType?: 'daily' | 'total') => void;
    onEdit?: (habit: Habit) => void;
    onClose: () => void;
}

const COLORS = ['#10b981', '#3b82f6', '#8b5cf6', '#f43f5e', '#facc15', '#06b6d4'];
const EMOJIS = ['🏃', '💧', '📚', '🧘', '💻', '🏋️', '🥗', '🎸', '🎨', '🚀'];

export default function HabitForm({ habitToEdit, onAdd, onEdit, onClose }: HabitFormProps) {
    const [name, setName] = useState(habitToEdit?.name || '');
    const [emoji, setEmoji] = useState(habitToEdit?.emoji || '🏃');
    const [color, setColor] = useState(habitToEdit?.color || COLORS[0]);
    const [weightage, setWeightage] = useState(habitToEdit?.weightage !== undefined ? habitToEdit.weightage : 1);

    const initialTargetMode = habitToEdit?.targetType || (habitToEdit?.target !== undefined ? 'daily' : 'none');
    const [targetMode, setTargetMode] = useState<'none' | 'daily' | 'total'>(initialTargetMode);
    const [target, setTarget] = useState(habitToEdit?.target ? habitToEdit.target.toString() : '');
    const [unit, setUnit] = useState(habitToEdit?.unit || '');
    const [optionsInput, setOptionsInput] = useState(habitToEdit?.options?.join(', ') || '');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (name.trim()) {
            const isContinuous = targetMode !== 'none';
            const finalTarget = isContinuous && target ? Number(target) : undefined;
            const finalUnit = isContinuous ? unit.trim() : undefined;
            const finalTargetType = isContinuous ? targetMode : undefined;
            const finalOptions = optionsInput.trim() ? optionsInput.split(',').map(s => s.trim()).filter(s => s) : undefined;

            if (habitToEdit && onEdit) {
                // Edit Mode
                onEdit({
                    ...habitToEdit,
                    name: name.trim(),
                    emoji,
                    color,
                    weightage,
                    target: finalTarget,
                    targetType: finalTargetType,
                    unit: finalUnit,
                    options: finalOptions
                });
            } else {
                // Add Mode
                onAdd(name.trim(), emoji, color, weightage, finalTarget, finalUnit, finalOptions, finalTargetType);
            }
            onClose();
        }
    };

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 50
        }}>
            <div className="glass-panel animate-slide-up" style={{ width: '400px', padding: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px' }}>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: '600' }}>{habitToEdit ? 'Edit Habit' : 'New Habit'}</h2>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Habit Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g. Morning Jog"
                            autoFocus
                            style={{
                                width: '100%', padding: '12px 16px', borderRadius: '8px',
                                background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-color)',
                                color: 'white', fontSize: '1rem', outline: 'none'
                            }}
                        />
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Icon</label>
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                            {EMOJIS.map(e => (
                                <button
                                    key={e} type="button" onClick={() => setEmoji(e)}
                                    style={{
                                        width: '40px', height: '40px', borderRadius: '8px',
                                        background: emoji === e ? 'rgba(255,255,255,0.1)' : 'transparent',
                                        border: emoji === e ? '1px solid rgba(255,255,255,0.2)' : '1px solid transparent',
                                        cursor: 'pointer', fontSize: '1.2rem',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                                    }}
                                >
                                    {e}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Weightage (Importance)</label>
                        <input
                            type="number"
                            min="0"
                            max="100"
                            value={weightage}
                            onChange={(e) => setWeightage(Math.min(100, Math.max(0, parseInt(e.target.value) || 0)))}
                            style={{
                                width: '100%', padding: '12px 16px', borderRadius: '8px',
                                background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-color)',
                                color: 'white', fontSize: '1rem', outline: 'none'
                            }}
                        />
                    </div>

                    <div style={{ marginBottom: '32px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Theme Color</label>
                        <div style={{ display: 'flex', gap: '12px' }}>
                            {COLORS.map(c => (
                                <button
                                    key={c} type="button" onClick={() => setColor(c)}
                                    style={{
                                        width: '32px', height: '32px', borderRadius: '50%',
                                        background: c, cursor: 'pointer',
                                        border: color === c ? '3px solid white' : '2px solid transparent',
                                        transform: color === c ? 'scale(1.1)' : 'scale(1)',
                                        transition: 'all 0.2s'
                                    }}
                                />
                            ))}
                        </div>
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Variants / Options (comma separated)</label>
                        <input
                            type="text"
                            value={optionsInput}
                            onChange={(e) => setOptionsInput(e.target.value)}
                            placeholder="e.g. Chest, Back, Legs"
                            style={{
                                width: '100%', padding: '12px 16px', borderRadius: '8px',
                                background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-color)',
                                color: 'white', fontSize: '0.9rem', outline: 'none'
                            }}
                        />
                        <p style={{ marginTop: '8px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>Optional. Choose one of these when logging progress.</p>
                    </div>

                    <div style={{ marginBottom: '32px', padding: '16px', background: 'rgba(255,255,255,0.05)', borderRadius: '12px' }}>
                        <label style={{ display: 'block', marginBottom: '12px', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Target Type</label>
                        <div style={{ display: 'flex', gap: '8px', marginBottom: targetMode !== 'none' ? '16px' : '0' }}>
                            {(['none', 'daily', 'total'] as const).map(mode => (
                                <button
                                    key={mode}
                                    type="button"
                                    onClick={() => setTargetMode(mode)}
                                    style={{
                                        flex: 1, padding: '8px', borderRadius: '8px', fontSize: '0.875rem', fontWeight: '500',
                                        cursor: 'pointer', transition: 'all 0.2s',
                                        background: targetMode === mode ? 'var(--accent-color)' : 'rgba(255,255,255,0.05)',
                                        color: targetMode === mode ? '#000' : 'var(--text-primary)',
                                        border: `1px solid ${targetMode === mode ? 'var(--accent-color)' : 'var(--border-color)'}`
                                    }}
                                >
                                    {mode === 'none' ? 'No Target' : mode === 'daily' ? 'Daily Target' : 'Total Goal'}
                                </button>
                            ))}
                        </div>

                        {targetMode !== 'none' && (
                            <div style={{ display: 'flex', gap: '12px', animation: 'slide-up 0.2s ease-out' }}>
                                <div style={{ flex: 1 }}>
                                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{targetMode === 'total' ? 'Overall Target' : 'Daily Target'}</label>
                                    <input
                                        type="number"
                                        min="1"
                                        value={target}
                                        onChange={(e) => setTarget(e.target.value)}
                                        placeholder={targetMode === 'total' ? 'e.g. 200' : 'e.g. 10000'}
                                        required
                                        style={{
                                            width: '100%', padding: '10px 12px', borderRadius: '8px',
                                            background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-color)',
                                            color: 'white', fontSize: '0.9rem', outline: 'none'
                                        }}
                                    />
                                </div>
                                <div style={{ flex: 1 }}>
                                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Unit</label>
                                    <input
                                        type="text"
                                        value={unit}
                                        onChange={(e) => setUnit(e.target.value)}
                                        placeholder="e.g. steps"
                                        style={{
                                            width: '100%', padding: '10px 12px', borderRadius: '8px',
                                            background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-color)',
                                            color: 'white', fontSize: '0.9rem', outline: 'none'
                                        }}
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={!name.trim()}
                        style={{
                            width: '100%', padding: '14px', borderRadius: '8px',
                            background: 'white', color: 'black',
                            border: 'none', fontSize: '1rem', fontWeight: '600',
                            cursor: name.trim() ? 'pointer' : 'not-allowed',
                            opacity: name.trim() ? 1 : 0.5,
                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
                        }}
                    >
                        {habitToEdit ? 'Save Changes' : (
                            <>
                                <Plus size={18} />
                                Create Habit
                            </>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
}
