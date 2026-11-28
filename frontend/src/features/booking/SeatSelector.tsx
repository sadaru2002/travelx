import React from 'react';

export const SeatSelector: React.FC<{
  seats: number;
  maxSeats: number;
  onChange: (seats: number) => void;
}> = ({ seats, maxSeats, onChange }) => {
  const options = Array.from({ length: Math.min(30, Math.max(1, maxSeats)) }, (_, i) => i + 1);

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
      <label htmlFor="seat-select" style={{ fontSize: '0.9rem', fontWeight: 600 }}>
        Participants:
      </label>
      <select
        id="seat-select"
        value={seats}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{
          padding: '0.5rem 1rem',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--color-border)',
          fontFamily: 'inherit',
          fontSize: '0.95rem',
          outline: 'none'
        }}
      >
        {options.map((num) => (
          <option key={num} value={num}>
            {num} {num === 1 ? 'seat' : 'seats'}
          </option>
        ))}
      </select>
    </div>
  );
};

