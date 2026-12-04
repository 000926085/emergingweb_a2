'use client';

import { useState, useEffect } from 'react';

export function APIToggle() {
    const [endpoints, setEndpoints] = useState<Record<string, boolean>>({
        allRequests: false,
        statusRequests: false,
    });

    useEffect(() => {
        fetch('/api/endpoints')
            .then((res) => (res.ok ? res.json() : []))
            .then((rows) => {
                if (!Array.isArray(rows)) return;
      
                const mapped = Object.fromEntries(
                    rows.map((r) => [r.route, Boolean(r.enabled)])
                );
      
                setEndpoints((prev) => ({ ...prev, ...mapped }));
            });
    }, []);

    const handleToggle = (key) => {
        const nextValue = !endpoints[key];

        setEndpoints((prev) => ({
            ...prev,
            [key]: nextValue,
        }));

        fetch('/api/endpoints', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ route: key, enabled: nextValue }),
        });
    };

    return (
        <div className="alert alert-light border shadow-sm p-3">
            <ul className="d-flex flex-column mb-0 list-unstyled" style={{ gap: '24px' }}>
                <li className="d-flex justify-content-between align-items-start">
                    <div>
                        <strong>http://localhost:3000/api/requests</strong>
                        <ul className="mt-1">
                            <li>Fetches the entire collection of requests found within the database.</li>
                        </ul>
                    </div>
                
                    <div className="form-check form-switch ms-3">
                        <input
                            className="form-check-input"
                            type="checkbox"
                            role="switch"
                            id="toggleAllRequests"
                            checked={endpoints.allRequests ?? false}
                            onChange={() => handleToggle('allRequests')}
                        />
                    </div>
                </li>

                <li className="d-flex justify-content-between align-items-start">
                    <div>
                        <strong>http://localhost:3000/api/requests/[status]</strong>
                        <ul className="mt-1">
                            <li>Fetches every request that matches the supplied status.</li>
                            <li>Pending, Approved, Denied, Returned</li>
                        </ul>
                    </div>
                    
                    <div className="form-check form-switch ms-3">
                        <input
                            className="form-check-input"
                            type="checkbox"
                            role="switch"
                            id="toggleStatusRequests"
                            checked={endpoints.statusRequests ?? false}
                            onChange={() => handleToggle('statusRequests')}
                        />
                    </div>
                </li>
            </ul>
        </div>
    )
}