import React from 'react';
import { Layers, ShieldCheck, Database, Server, RefreshCw, CheckCircle2 } from 'lucide-react';

export const About: React.FC = () => {
  return (
    <div className="shell" style={{ padding: '3.5rem 0', maxWidth: 960 }}>
      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <span className="eyebrow">ITS4243 MICROSERVICES & CLOUD COMPUTING</span>
        <h1 className="serif" style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>
          TravelX Architectural Blueprint
        </h1>
        <p style={{ color: 'var(--color-muted)', maxWidth: 640, margin: '0 auto' }}>
          Academic prototype implementation of a multi-operator tour reservation platform with
          decoupled microservices, atomic seat holds, and transactional outbox event delivery.
        </p>
      </div>

      {/* Group Members Card */}
      <div style={{ background: '#ffffff', borderRadius: 'var(--radius-lg)', padding: '2rem', border: '1px solid var(--color-border)', marginBottom: '2.5rem', boxShadow: 'var(--shadow-sm)' }}>
        <h3 style={{ marginBottom: '1rem' }}>Project Authors & Group Members</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
          <div style={{ padding: '1rem', background: 'var(--color-brand-light)', borderRadius: 'var(--radius-md)' }}>
            <strong>A.T.L. Sandaruwan</strong>
            <div style={{ fontSize: '0.85rem', color: 'var(--color-brand)' }}>Student ID: ICT/22/919</div>
          </div>
          <div style={{ padding: '1rem', background: 'var(--color-brand-light)', borderRadius: 'var(--radius-md)' }}>
            <strong>R.A.H.G. Ranasingha</strong>
            <div style={{ fontSize: '0.85rem', color: 'var(--color-brand)' }}>Student ID: ICT/22/905</div>
          </div>
          <div style={{ padding: '1rem', background: 'var(--color-brand-light)', borderRadius: 'var(--radius-md)' }}>
            <strong>P.L.C. Madhushan</strong>
            <div style={{ fontSize: '0.85rem', color: 'var(--color-brand)' }}>Student ID: ICT/22/877</div>
          </div>
        </div>
      </div>

      {/* 5 Core Business Scenarios */}
      <div style={{ marginBottom: '3rem' }}>
        <h2 className="serif" style={{ marginBottom: '1.5rem' }}>Five Core Business Scenarios</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ background: '#ffffff', padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
            <h4 style={{ color: 'var(--color-brand)', marginBottom: '0.5rem' }}>
              5.1 Operator Publishes a Tour Experience
            </h4>
            <p style={{ fontSize: '0.9rem', color: '#4b5563', lineHeight: 1.6 }}>
              An approved tour operator creates an experience with destination, meeting location, duration,
              and price. Departures with capacity are configured, validated by Catalog and Availability
              services, and published for public discovery.
            </p>
          </div>

          <div style={{ background: '#ffffff', padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
            <h4 style={{ color: 'var(--color-brand)', marginBottom: '0.5rem' }}>
              5.2 Traveler Discovers Tours and Checks Seats
            </h4>
            <p style={{ fontSize: '0.9rem', color: '#4b5563', lineHeight: 1.6 }}>
              Travelers filter experiences by destination, category, and date. The Tour Service supplies
              descriptions and the Availability Service computes remaining seats for chosen departures.
            </p>
          </div>

          <div style={{ background: '#ffffff', padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
            <h4 style={{ color: 'var(--color-brand)', marginBottom: '0.5rem' }}>
              5.3 Traveler Submits a Capacity-Aware Booking
            </h4>
            <p style={{ fontSize: '0.9rem', color: '#4b5563', lineHeight: 1.6 }}>
              The Booking Service asks Availability to reserve seats. Availability executes an atomic
              capacity check and sets a time-limited seat hold (30 minutes). The request is recorded as
              PENDING and an Outbox event is stored atomically.
            </p>
          </div>

          <div style={{ background: '#ffffff', padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
            <h4 style={{ color: 'var(--color-brand)', marginBottom: '0.5rem' }}>
              5.4 Operator Confirms or Declines a Booking
            </h4>
            <p style={{ fontSize: '0.9rem', color: '#4b5563', lineHeight: 1.6 }}>
              The operator reviews pending requests. On acceptance, Booking asks Availability to commit the
              valid hold (heldSeats &rarr; confirmedSeats) and marks the record CONFIRMED. On decline or
              cancellation, the hold is released.
            </p>
          </div>

          <div style={{ background: '#ffffff', padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
            <h4 style={{ color: 'var(--color-brand)', marginBottom: '0.5rem' }}>
              5.5 Traveler Receives Reservation Updates
            </h4>
            <p style={{ fontSize: '0.9rem', color: '#4b5563', lineHeight: 1.6 }}>
              The Booking Service publishes status events. The Notification Service consumes events
              idempotently, renders the message, and stores in-app notifications for travelers.
            </p>
          </div>
        </div>
      </div>

      {/* Architecture Highlights */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
        <div style={{ background: '#ffffff', padding: '1.5rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
          <Database size={24} color="var(--color-brand)" style={{ marginBottom: '0.75rem' }} />
          <h4>Database-per-Service</h4>
          <p style={{ fontSize: '0.85rem', color: 'var(--color-muted)', marginTop: '0.5rem', lineHeight: 1.6 }}>
            Five isolated MongoDB databases (User, Catalog, Availability, Booking, Notification) ensuring
            independent scaling and schema boundaries.
          </p>
        </div>

        <div style={{ background: '#ffffff', padding: '1.5rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
          <ShieldCheck size={24} color="var(--color-brand)" style={{ marginBottom: '0.75rem' }} />
          <h4>Atomic Invariants</h4>
          <p style={{ fontSize: '0.85rem', color: 'var(--color-muted)', marginTop: '0.5rem', lineHeight: 1.6 }}>
            Conditional atomic increments and MongoDB transactions ensure seat commitments never silently
            exceed capacity, even under heavy concurrency.
          </p>
        </div>

        <div style={{ background: '#ffffff', padding: '1.5rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
          <RefreshCw size={24} color="var(--color-brand)" style={{ marginBottom: '0.75rem' }} />
          <h4>Fault Recovery & Outbox</h4>
          <p style={{ fontSize: '0.85rem', color: 'var(--color-muted)', marginTop: '0.5rem', lineHeight: 1.6 }}>
            Transactional outbox pattern decouples notification delivery from booking transactions with
            background recovery workers for interrupted states.
          </p>
        </div>
      </div>
    </div>
  );
};

