/**
 * Exact starting dataset provided by the user (Salem -> Attur).
 * Used ONLY as a read-only preview when Supabase credentials are not yet set in .env.
 * Edits are NEVER stored in browser storage.
 */
function makeTrip(id, route_id, operator, route_number, departure, via, arrival) {
    const stops = [
        { id: `${id}-s0`, trip_id: id, stop_order: 0, stop_name: 'Salem', estimated_time: departure },
        { id: `${id}-s1`, trip_id: id, stop_order: 1, stop_name: 'Via stop', estimated_time: via },
        { id: `${id}-s2`, trip_id: id, stop_order: 2, stop_name: 'Attur', estimated_time: arrival },
    ];
    return {
        id,
        route_id,
        operator,
        route_number,
        origin: 'Salem',
        destination: 'Attur',
        departure_time: departure,
        arrival_time: arrival,
        last_verified_date: null,
        is_active: true,
        tracking_enabled: false,
        stops,
    };
}
export const STARTING_ROUTES = [
    {
        id: '10000000-0000-0000-0000-000000000001',
        operator: 'TNSTC',
        route_number: '6',
        origin: 'Salem',
        destination: 'Attur',
        direction_label: 'outbound',
        notes: null,
        is_active: true,
    },
    {
        id: '10000000-0000-0000-0000-000000000002',
        operator: 'Sri Saratha',
        route_number: null,
        origin: 'Salem',
        destination: 'Attur',
        direction_label: 'outbound',
        notes: null,
        is_active: true,
    },
    {
        id: '10000000-0000-0000-0000-000000000003',
        operator: 'TNSTC',
        route_number: '7',
        origin: 'Salem',
        destination: 'Attur',
        direction_label: 'outbound',
        notes: null,
        is_active: true,
    },
    {
        id: '10000000-0000-0000-0000-000000000004',
        operator: 'TNSTC',
        route_number: '31',
        origin: 'Salem',
        destination: 'Attur',
        direction_label: 'outbound',
        notes: null,
        is_active: true,
    },
];
export const STARTING_TRIPS = [
    // TNSTC 6
    makeTrip('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'TNSTC', '6', '06:55', '07:10', '08:10'),
    makeTrip('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', 'TNSTC', '6', '10:25', '10:40', '11:40'),
    makeTrip('20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000001', 'TNSTC', '6', '12:55', '13:10', '14:10'),
    makeTrip('20000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000001', 'TNSTC', '6', '15:55', '16:10', '17:10'),
    makeTrip('20000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000001', 'TNSTC', '6', '18:40', '18:55', '19:55'),
    makeTrip('20000000-0000-0000-0000-000000000006', '10000000-0000-0000-0000-000000000001', 'TNSTC', '6', '21:50', '22:05', '23:15'),
    // Sri Saratha (route number intentionally blank)
    makeTrip('20000000-0000-0000-0000-000000000007', '10000000-0000-0000-0000-000000000002', 'Sri Saratha', null, '07:55', '08:10', '09:10'),
    makeTrip('20000000-0000-0000-0000-000000000008', '10000000-0000-0000-0000-000000000002', 'Sri Saratha', null, '10:55', '11:10', '12:00'),
    makeTrip('20000000-0000-0000-0000-000000000009', '10000000-0000-0000-0000-000000000002', 'Sri Saratha', null, '13:45', '14:00', '14:50'),
    makeTrip('20000000-0000-0000-0000-000000000010', '10000000-0000-0000-0000-000000000002', 'Sri Saratha', null, '16:35', '16:50', '18:00'),
    makeTrip('20000000-0000-0000-0000-000000000011', '10000000-0000-0000-0000-000000000002', 'Sri Saratha', null, '19:10', '19:25', '20:10'),
    makeTrip('20000000-0000-0000-0000-000000000012', '10000000-0000-0000-0000-000000000002', 'Sri Saratha', null, '22:05', '22:20', '23:20'),
    // TNSTC 7
    makeTrip('20000000-0000-0000-0000-000000000013', '10000000-0000-0000-0000-000000000003', 'TNSTC', '7', '08:55', '09:10', '10:10'),
    makeTrip('20000000-0000-0000-0000-000000000014', '10000000-0000-0000-0000-000000000003', 'TNSTC', '7', '14:35', '14:50', '15:50'),
    // TNSTC 31
    makeTrip('20000000-0000-0000-0000-000000000015', '10000000-0000-0000-0000-000000000004', 'TNSTC', '31', '11:55', '12:10', '13:10'),
    makeTrip('20000000-0000-0000-0000-000000000016', '10000000-0000-0000-0000-000000000004', 'TNSTC', '31', '15:10', '15:25', '16:10'),
    makeTrip('20000000-0000-0000-0000-000000000017', '10000000-0000-0000-0000-000000000004', 'TNSTC', '31', '19:40', '19:55', '20:40'),
];
