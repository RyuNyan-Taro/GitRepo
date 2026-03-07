interface StatCardProps {
    label: string;
    value: number;
    icon: string;
}

export function StatCard({ label, value, icon }: StatCardProps) {
    return (
        <div className="bg-white p-4 rounded-lg border border-gray-200 text-center hover:bg-gray-50 transition">
        <div className="text-2xl mb-2">{icon}</div>
            <p className="text-gray-600 text-sm font-semibold">{label}</p>
        <p className="text-2xl font-bold text-blue-600">{value.toLocaleString()}</p>
        </div>
);
}