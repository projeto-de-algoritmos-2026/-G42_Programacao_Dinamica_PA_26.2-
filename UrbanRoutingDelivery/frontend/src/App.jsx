import React, { useState } from 'react';

const COORDENADAS = [
    { id: "Centro de Distribuicao", x: 44.0, y: 47.0 },
    { id: "Asa Sul", x: 53.0, y: 59.0 },
    { id: "Taguatinga", x: 25.0, y: 65.0 },
    { id: "Samambaia", x: 20.0, y: 89.0 },
    { id: "Ceilandia", x: 13.0, y: 74.0 },
    { id: "Sudoeste", x: 34.0, y: 51.0 },
    { id: "Asa Norte", x: 51.0, y: 35.0 },
    { id: "Lago Norte", x: 63.0, y: 25.0 },
    { id: "Lago Sul", x: 67.0, y: 67.0 },
    { id: "Jardim Botanico", x: 78.0, y: 80.0 },
    { id: "Sobradinho", x: 57.0, y: 9.0 },
    { id: "Deposito Isolado", x: 87.0, y: 13.0 }
];

const formatCurrency = (value) =>
    Number(value).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const parseTimeToMinutes = (timeString) => {
    const match = /^(\d{1,2}):(\d{2})$/.exec(String(timeString).trim());
    if (!match) return NaN;
    const hours = Number(match[1]);
    const minutes = Number(match[2]);
    if (hours > 23 || minutes > 59) return NaN;
    return hours * 60 + minutes;
};

const formatMinutesToTime = (minutes) => {
    const total = Number(minutes);
    if (!Number.isFinite(total)) return '--:--';
    const hours = Math.floor(total / 60);
    const mins = total % 60;
    return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
};

export default function App() {
    const [mode, setMode] = useState('routing');

    const [source, setSource] = useState('Centro de Distribuicao');
    const [target, setTarget] = useState('Lago Sul');
    const [routeResult, setRouteResult] = useState(null);
    const [routeError, setRouteError] = useState('');
    const [routeLoading, setRouteLoading] = useState(false);

    const [taskDestination, setTaskDestination] = useState('');
    const [taskStart, setTaskStart] = useState('');
    const [taskEnd, setTaskEnd] = useState('');
    const [customTasks, setCustomTasks] = useState([]);
    const [scheduleResult, setScheduleResult] = useState(null);
    const [scheduleError, setScheduleError] = useState('');
    const [scheduleLoading, setScheduleLoading] = useState(false);

    const [customPoints, setCustomPoints] = useState([]);
    const [cpSourceId, setCpSourceId] = useState('');
    const [cpPointX, setCpPointX] = useState('');
    const [cpPointY, setCpPointY] = useState('');
    const [cpResult, setCpResult] = useState(null);
    const [cpError, setCpError] = useState('');
    const [cpLoading, setCpLoading] = useState(false);

    const [cargoCapacity, setCargoCapacity] = useState('50');
    const [customCargoItems, setCustomCargoItems] = useState([]);
    const [cargoId, setCargoId] = useState('');
    const [cargoDestination, setCargoDestination] = useState('');
    const [cargoWeight, setCargoWeight] = useState('');
    const [cargoValue, setCargoValue] = useState('');
    const [cargoFormError, setCargoFormError] = useState('');
    const [knapsackResult, setKnapsackResult] = useState(null);
    const [knapsackError, setKnapsackError] = useState('');
    const [knapsackLoading, setKnapsackLoading] = useState(false);

    const handleCalculateRoute = async () => {
        setRouteLoading(true);
        setRouteError('');
        setRouteResult(null);
        try {
            const params = new URLSearchParams({ source: source.trim(), target: target.trim() });
            const res = await fetch(`http://localhost:3000/api/route?${params.toString()}`);
            const data = await res.json();
            if (!res.ok || data.status === 'error') {
                throw new Error(data.message || data.error || 'Erro ao calcular rota.');
            }
            setRouteResult(data);
        } catch (err) {
            setRouteError(err.message);
        } finally {
            setRouteLoading(false);
        }
    };

    const handleAddTask = (e) => {
        e.preventDefault();
        const trimmedDestination = taskDestination.trim();
        if (!trimmedDestination || !taskStart || !taskEnd) {
            setScheduleError('Preencha o destino e os horários de início e fim.');
            return;
        }
        const startTime = parseTimeToMinutes(taskStart);
        const endTime = parseTimeToMinutes(taskEnd);
        if (!Number.isInteger(startTime) || !Number.isInteger(endTime)) {
            setScheduleError('Informe horários válidos no formato HH:MM.');
            return;
        }
        if (endTime <= startTime) {
            setScheduleError('O horário de fim deve ser posterior ao horário de início.');
            return;
        }
        setScheduleError('');
        const newId = `T${customTasks.length + 1}`;
        setCustomTasks([...customTasks, { id: newId, destination: trimmedDestination, startTime, endTime }]);
        setTaskDestination('');
        setTaskStart('');
        setTaskEnd('');
    };

    const handleCalculateSchedule = async () => {
        setScheduleLoading(true);
        setScheduleError('');
        setScheduleResult(null);
        try {
            const res = await fetch('http://localhost:3000/api/schedule', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ tasks: customTasks })
            });
            const data = await res.json();
            if (data.status === 'error') throw new Error(data.message);
            setScheduleResult(data);
        } catch (err) {
            setScheduleError(err.message);
        } finally {
            setScheduleLoading(false);
        }
    };

    const handleAddPoint = (e) => {
        e.preventDefault();
        if (!cpSourceId || !cpPointX || !cpPointY) return;
        if (customPoints.find(p => p.id === cpSourceId)) return;
        setCpResult(null);
        setCustomPoints([...customPoints, { id: cpSourceId, x: parseFloat(cpPointX), y: parseFloat(cpPointY) }]);
        setCpSourceId('');
        setCpPointX('');
        setCpPointY('');
    };

    const handleRemovePoint = (id) => {
        setCpResult(null);
        setCustomPoints(customPoints.filter(p => p.id !== id));
    };

    const handleClosestPair = async () => {
        setCpResult(null);
        setCpError('');
        setCpLoading(true);
        try {
            const res = await fetch('http://localhost:3000/api/closest-pair', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ points: customPoints })
            });
            const data = await res.json();
            if (data.status === 'error') throw new Error(data.message);
            setCpResult(data);
        } catch (err) {
            setCpError(err.message);
        } finally {
            setCpLoading(false);
        }
    };

    const handleCapacityChange = (e) => {
        setCargoCapacity(e.target.value);
        setKnapsackResult(null);
        setKnapsackError('');
    };

    const handleAddCargoItem = (e) => {
        e.preventDefault();
        const trimmedId = cargoId.trim();
        const trimmedDestination = cargoDestination.trim();

        if (!trimmedId || !trimmedDestination || cargoWeight.trim() === '' || cargoValue.trim() === '') {
            setCargoFormError('Preencha todos os campos da encomenda.');
            return;
        }

        if (customCargoItems.some((item) => item.id === trimmedId)) {
            setCargoFormError('Já existe uma encomenda cadastrada com este ID.');
            return;
        }

        const parsedWeight = Number(cargoWeight);
        if (!Number.isInteger(parsedWeight) || parsedWeight <= 0) {
            setCargoFormError('O peso deve ser um número inteiro maior que zero.');
            return;
        }

        const parsedValue = Number(cargoValue);
        if (!Number.isFinite(parsedValue) || parsedValue < 0) {
            setCargoFormError('O valor do frete deve ser um número válido maior ou igual a zero.');
            return;
        }

        setCargoFormError('');
        setKnapsackResult(null);
        setKnapsackError('');
        setCustomCargoItems([
            ...customCargoItems,
            {
                id: trimmedId,
                destination: trimmedDestination,
                weight: parsedWeight,
                value: parsedValue
            }
        ]);
        setCargoId('');
        setCargoDestination('');
        setCargoWeight('');
        setCargoValue('');
    };

    const handleRemoveCargoItem = (id) => {
        setKnapsackResult(null);
        setKnapsackError('');
        setCustomCargoItems(customCargoItems.filter((item) => item.id !== id));
    };

    const handleOptimizeCargo = async () => {
        setKnapsackResult(null);
        setKnapsackError('');

        const parsedCapacity = Number(cargoCapacity);
        if (cargoCapacity.trim() === '' || !Number.isInteger(parsedCapacity) || parsedCapacity < 0) {
            setKnapsackError('A capacidade do veículo deve ser um número inteiro maior ou igual a zero.');
            return;
        }

        setKnapsackLoading(true);
        try {
            const res = await fetch('http://localhost:3000/api/knapsack', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    capacity: parsedCapacity,
                    items: customCargoItems
                })
            });
            const data = await res.json();
            if (!res.ok || data.status === 'error') {
                throw new Error(data.error || data.message || 'Erro ao otimizar carga.');
            }
            setKnapsackResult(data);
        } catch (err) {
            setKnapsackError(err.message);
        } finally {
            setKnapsackLoading(false);
        }
    };

    const cpPointsToDraw = customPoints.length > 0 ? customPoints : COORDENADAS;
    const occupancyPercent = knapsackResult && knapsackResult.capacity > 0
        ? Math.min(100, (knapsackResult.total_weight / knapsackResult.capacity) * 100)
        : 0;

    return (
        <div className="flex h-screen bg-gray-950 text-white font-sans overflow-hidden">
            <aside className="w-80 bg-gray-900 border-r border-gray-800 flex flex-col">
                <div className="p-6 border-b border-gray-800">
                    <h1 className="text-xl font-bold tracking-tight">UrbanRoutingDelivery</h1>
                    <p className="text-sm text-gray-400 mt-1">Sistema Logistico</p>
                </div>

                <div className="flex p-4 gap-1.5 bg-gray-800/50">
                    <button
                        onClick={() => setMode('routing')}
                        className={`flex-1 py-2 text-xs font-medium rounded-md transition-colors ${mode === 'routing' ? 'bg-indigo-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
                    >
                        Rotas
                    </button>
                    <button
                        onClick={() => setMode('scheduling')}
                        className={`flex-1 py-2 text-xs font-medium rounded-md transition-colors ${mode === 'scheduling' ? 'bg-indigo-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
                    >
                        Agenda
                    </button>
                    <button
                        onClick={() => setMode('closestPair')}
                        className={`flex-1 py-2 text-xs font-medium rounded-md transition-colors ${mode === 'closestPair' ? 'bg-indigo-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
                    >
                        Agrupar
                    </button>
                    <button
                        onClick={() => setMode('knapsack')}
                        className={`flex-1 py-2 text-xs font-medium rounded-md transition-colors ${mode === 'knapsack' ? 'bg-emerald-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
                    >
                        Carga
                    </button>
                </div>

                <div className="px-6 py-4 border-b border-gray-800">
                    <h2 className="text-xs font-semibold text-gray-500 tracking-widest mb-3">MALHA URBANA</h2>
                    <ul className="space-y-1.5 max-h-44 overflow-y-auto">
                        {COORDENADAS.map((c) => (
                            <li key={c.id} className="flex items-center gap-2 text-xs text-gray-300">
                                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0"></span>
                                <span className="truncate">{c.id}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                <datalist id="destinos-malha">
                    {COORDENADAS.map((c) => (
                        <option key={c.id} value={c.id} />
                    ))}
                </datalist>

                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    {mode === 'routing' && (
                        <>
                            <div>
                                <label className="block text-xs font-medium text-gray-400 mb-2">Origem</label>
                                <input
                                    type="text"
                                    value={source}
                                    onChange={(e) => setSource(e.target.value)}
                                    className="w-full bg-gray-950 border border-gray-800 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-400 mb-2">Destino</label>
                                <input
                                    type="text"
                                    value={target}
                                    onChange={(e) => setTarget(e.target.value)}
                                    className="w-full bg-gray-950 border border-gray-800 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
                                />
                            </div>
                            <button
                                onClick={handleCalculateRoute}
                                disabled={routeLoading}
                                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 px-4 rounded-md transition-colors disabled:opacity-50"
                            >
                                {routeLoading ? 'Calculando...' : 'Calcular Rota'}
                            </button>
                            {routeError && (
                                <div className="p-3 bg-red-900/30 border border-red-900/50 rounded-md text-red-400 text-sm">
                                    {routeError}
                                </div>
                            )}
                        </>
                    )}

                    {mode === 'scheduling' && (
                        <>
                            <form onSubmit={handleAddTask} className="space-y-4">
                                <div>
                                    <label className="block text-xs font-medium text-gray-400 mb-2">Destino</label>
                                    <input
                                        type="text"
                                        value={taskDestination}
                                        onChange={(e) => setTaskDestination(e.target.value)}
                                        className="w-full bg-gray-950 border border-gray-800 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-medium text-gray-400 mb-2">Início</label>
                                        <input
                                            type="time"
                                            value={taskStart}
                                            onChange={(e) => setTaskStart(e.target.value)}
                                            className="w-full bg-gray-950 border border-gray-800 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 [color-scheme:dark]"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-400 mb-2">Fim</label>
                                        <input
                                            type="time"
                                            value={taskEnd}
                                            onChange={(e) => setTaskEnd(e.target.value)}
                                            className="w-full bg-gray-950 border border-gray-800 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 [color-scheme:dark]"
                                        />
                                    </div>
                                </div>
                                <button
                                    type="submit"
                                    className="w-full bg-gray-800 hover:bg-gray-700 text-white font-medium py-2 px-4 rounded-md transition-colors"
                                >
                                    Adicionar Tarefa
                                </button>
                            </form>
                            <div className="space-y-2">
                                {customTasks.map((t, i) => (
                                    <div key={i} className="flex justify-between items-center text-xs bg-gray-950 p-2 rounded border border-gray-800">
                                        <span>{t.destination} ({formatMinutesToTime(t.startTime)} - {formatMinutesToTime(t.endTime)})</span>
                                    </div>
                                ))}
                            </div>
                            <button
                                onClick={handleCalculateSchedule}
                                disabled={scheduleLoading}
                                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 px-4 rounded-md transition-colors disabled:opacity-50"
                            >
                                {scheduleLoading ? 'Otimizando...' : 'Otimizar Agenda'}
                            </button>
                            {scheduleError && (
                                <div className="p-3 bg-red-900/30 border border-red-900/50 rounded-md text-red-400 text-sm">
                                    {scheduleError}
                                </div>
                            )}
                        </>
                    )}

                    {mode === 'closestPair' && (
                        <>
                            <form onSubmit={handleAddPoint} className="space-y-4">
                                <div>
                                    <label className="block text-xs font-medium text-gray-400 mb-2">ID do Ponto</label>
                                    <input
                                        type="text"
                                        value={cpSourceId}
                                        onChange={(e) => setCpSourceId(e.target.value)}
                                        className="w-full bg-gray-950 border border-gray-800 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
                                        placeholder="Ex: Cliente A"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-medium text-gray-400 mb-2">Coord X</label>
                                        <input
                                            type="number"
                                            value={cpPointX}
                                            onChange={(e) => setCpPointX(e.target.value)}
                                            min="0"
                                            max="100"
                                            className="w-full bg-gray-950 border border-gray-800 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-400 mb-2">Coord Y</label>
                                        <input
                                            type="number"
                                            value={cpPointY}
                                            onChange={(e) => setCpPointY(e.target.value)}
                                            min="0"
                                            max="100"
                                            className="w-full bg-gray-950 border border-gray-800 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
                                        />
                                    </div>
                                </div>
                                <button
                                    type="submit"
                                    className="w-full bg-gray-800 hover:bg-gray-700 text-white font-medium py-2 px-4 rounded-md transition-colors"
                                >
                                    Adicionar Ponto
                                </button>
                            </form>
                            <div className="space-y-2">
                                {customPoints.map((p) => (
                                    <div key={p.id} className="flex justify-between items-center text-xs bg-gray-950 p-2 rounded border border-gray-800">
                                        <span className="truncate">{p.id} ({p.x}, {p.y})</span>
                                        <button
                                            onClick={() => handleRemovePoint(p.id)}
                                            className="text-gray-500 hover:text-red-400 px-2 font-bold"
                                        >
                                            ×
                                        </button>
                                    </div>
                                ))}
                            </div>
                            <button
                                onClick={handleClosestPair}
                                disabled={cpLoading}
                                className="w-full bg-rose-600 hover:bg-rose-700 text-white font-medium py-2 px-4 rounded-md transition-colors disabled:opacity-50 mt-4"
                            >
                                {cpLoading ? 'Buscando...' : 'Encontrar Par Mais Próximo'}
                            </button>
                            {cpError && (
                                <div className="p-3 bg-red-900/30 border border-red-900/50 rounded-md text-red-400 text-sm">
                                    {cpError}
                                </div>
                            )}
                        </>
                    )}

                    {mode === 'knapsack' && (
                        <>
                            <div>
                                <label className="block text-xs font-medium text-slate-400 mb-2">
                                    Capacidade do Veículo (kg)
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    step="1"
                                    value={cargoCapacity}
                                    onChange={handleCapacityChange}
                                    className="w-full bg-slate-950 border border-slate-800 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-emerald-500"
                                />
                            </div>

                            <form onSubmit={handleAddCargoItem} className="space-y-3 pt-2 border-t border-slate-800">
                                <div>
                                    <label className="block text-xs font-medium text-slate-400 mb-1.5">ID</label>
                                    <input
                                        type="text"
                                        value={cargoId}
                                        onChange={(e) => setCargoId(e.target.value)}
                                        placeholder="Ex: C1"
                                        className="w-full bg-slate-950 border border-slate-800 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-slate-400 mb-1.5">Destino</label>
                                    <input
                                        type="text"
                                        list="destinos-malha"
                                        value={cargoDestination}
                                        onChange={(e) => setCargoDestination(e.target.value)}
                                        placeholder="Ex: Asa Norte"
                                        className="w-full bg-slate-950 border border-slate-800 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-medium text-slate-400 mb-1.5">Peso (kg)</label>
                                        <input
                                            type="number"
                                            min="1"
                                            step="1"
                                            value={cargoWeight}
                                            onChange={(e) => setCargoWeight(e.target.value)}
                                            className="w-full bg-slate-950 border border-slate-800 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-slate-400 mb-1.5">Valor do Frete (R$)</label>
                                        <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={cargoValue}
                                            onChange={(e) => setCargoValue(e.target.value)}
                                            className="w-full bg-slate-950 border border-slate-800 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
                                        />
                                    </div>
                                </div>
                                {cargoFormError && (
                                    <div className="p-2.5 bg-rose-950/40 border border-rose-900/60 rounded-md text-rose-400 text-xs">
                                        {cargoFormError}
                                    </div>
                                )}
                                <button
                                    type="submit"
                                    className="w-full bg-slate-800 hover:bg-slate-700 text-white font-medium py-2 px-4 rounded-md transition-colors text-sm"
                                >
                                    Adicionar Encomenda
                                </button>
                            </form>

                            <div className="space-y-2">
                                {customCargoItems.length === 0 ? (
                                    <p className="text-xs text-slate-400 bg-slate-950/70 border border-slate-800 rounded-md p-3">
                                        Nenhuma encomenda adicionada. O cálculo usará as 6 encomendas padrão do DF.
                                    </p>
                                ) : (
                                    customCargoItems.map((item) => (
                                        <div
                                            key={item.id}
                                            className="flex justify-between items-center text-xs bg-slate-950 p-2.5 rounded border border-slate-800 gap-2"
                                        >
                                            <div className="min-w-0">
                                                <p className="font-medium text-slate-200 truncate">
                                                    {item.id} · {item.destination}
                                                </p>
                                                <p className="text-slate-400">
                                                    {item.weight} kg · {formatCurrency(item.value)}
                                                </p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveCargoItem(item.id)}
                                                className="text-slate-500 hover:text-rose-400 px-2 font-bold shrink-0"
                                            >
                                                ×
                                            </button>
                                        </div>
                                    ))
                                )}
                            </div>

                            <button
                                type="button"
                                onClick={handleOptimizeCargo}
                                disabled={knapsackLoading}
                                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-2 px-4 rounded-md transition-colors disabled:opacity-50"
                            >
                                {knapsackLoading ? 'Otimizando...' : 'Otimizar Carga'}
                            </button>
                        </>
                    )}
                </div>
            </aside>

            <main className="flex-1 bg-gray-950 p-8 relative flex flex-col overflow-y-auto">
                {mode === 'routing' && routeResult && (
                    <div className="mb-6 p-6 bg-gray-900 rounded-xl border border-gray-800">
                        <h2 className="text-xl font-semibold mb-2">Rota Encontrada</h2>
                        <p className="text-gray-400 mb-4">Distância Total: <span className="text-indigo-400 font-bold">{routeResult.distance}</span> km</p>
                        <div className="flex flex-wrap gap-2">
                            {routeResult.path.map((node, i) => (
                                <span key={i} className="px-3 py-1 bg-gray-800 rounded-full text-xs">{node}</span>
                            ))}
                        </div>
                    </div>
                )}

                {mode === 'scheduling' && scheduleResult && (
                    <div className="mb-6 p-6 bg-gray-900 rounded-xl border border-gray-800">
                        <h2 className="text-xl font-semibold mb-2">Agenda Otimizada</h2>
                        <p className="text-gray-400 mb-4">Tarefas Agendadas: <span className="text-indigo-400 font-bold">{scheduleResult.total_scheduled}</span></p>
                        <div className="space-y-4">
                            <div>
                                <h3 className="text-sm font-medium text-emerald-400 mb-2">Aceitas:</h3>
                                <div className="flex flex-wrap gap-2">
                                    {scheduleResult.scheduled.map((t, i) => (
                                        <span key={i} className="px-3 py-1 bg-emerald-900/30 border border-emerald-800 rounded text-xs text-emerald-300">
                                            {t.id}: {t.destination} ({formatMinutesToTime(t.startTime)} - {formatMinutesToTime(t.endTime)})
                                        </span>
                                    ))}
                                </div>
                            </div>
                            {scheduleResult.rejected && scheduleResult.rejected.length > 0 && (
                                <div>
                                    <h3 className="text-sm font-medium text-rose-400 mb-2">Rejeitadas (Conflito):</h3>
                                    <div className="flex flex-wrap gap-2">
                                        {scheduleResult.rejected.map((t, i) => (
                                            <span key={i} className="px-3 py-1 bg-rose-900/30 border border-rose-800 rounded text-xs text-rose-300">
                                                {t.id}: {t.destination} ({formatMinutesToTime(t.startTime)} - {formatMinutesToTime(t.endTime)})
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {mode === 'closestPair' && cpResult && (
                    <div className="mb-6 p-6 bg-gray-900 rounded-xl border border-gray-800">
                        <h2 className="text-xl font-semibold mb-2">Par Mais Próximo Encontrado</h2>
                        <p className="text-gray-400">
                            Distância Mínima: <span className="text-rose-400 font-bold">{cpResult.distance.toFixed(4)}</span> km
                        </p>
                        <div className="flex items-center gap-4 mt-4">
                            <div className="px-4 py-2 bg-gray-800 rounded border border-gray-700 flex-1 text-center">
                                <span className="block text-xs text-gray-500 mb-1">Ponto A</span>
                                <span className="font-medium text-sm text-gray-300">{cpResult.pointA.id}</span>
                            </div>
                            <div className="text-gray-600 font-bold">↔</div>
                            <div className="px-4 py-2 bg-gray-800 rounded border border-gray-700 flex-1 text-center">
                                <span className="block text-xs text-gray-500 mb-1">Ponto B</span>
                                <span className="font-medium text-sm text-gray-300">{cpResult.pointB.id}</span>
                            </div>
                        </div>
                    </div>
                )}

                {mode === 'knapsack' && (
                    <div className="space-y-6 flex-1 flex flex-col">
                        {knapsackError && (
                            <div className="p-4 bg-rose-950/40 border border-rose-900/60 rounded-xl text-rose-300 text-sm">
                                {knapsackError}
                            </div>
                        )}

                        {knapsackResult ? (
                            <>
                                <div className="p-6 bg-slate-900 rounded-xl border border-slate-800 space-y-5">
                                    <div className="flex flex-wrap items-start justify-between gap-4">
                                        <div>
                                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                                Otimização de Carga (Mochila 0/1)
                                            </p>
                                            <h2 className="text-2xl font-bold text-emerald-400 mt-1">
                                                {formatCurrency(knapsackResult.total_value)}
                                            </h2>
                                            <p className="text-xs text-slate-400 mt-1">Lucro Máximo Obtido</p>
                                        </div>
                                        <div className="flex gap-4">
                                            <div className="px-4 py-3 bg-slate-950 rounded-lg border border-slate-800 text-right">
                                                <span className="block text-xs text-slate-400">Peso Utilizado</span>
                                                <span className="text-sm font-semibold text-slate-100">
                                                    {knapsackResult.total_weight} / {knapsackResult.capacity} kg
                                                </span>
                                            </div>
                                            <div className="px-4 py-3 bg-slate-950 rounded-lg border border-slate-800 text-right">
                                                <span className="block text-xs text-slate-400">Ocupação</span>
                                                <span className="text-sm font-semibold text-indigo-400">
                                                    {occupancyPercent.toFixed(1)}%
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div>
                                        <div className="flex justify-between text-xs text-slate-400 mb-2">
                                            <span>Preenchimento do Baú</span>
                                            <span>{occupancyPercent.toFixed(1)}%</span>
                                        </div>
                                        <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                                            <div
                                                className="h-full bg-emerald-500 transition-all duration-300"
                                                style={{ width: `${occupancyPercent}%` }}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                    <div className="p-6 bg-slate-900 rounded-xl border border-slate-800 space-y-4">
                                        <div className="flex items-center justify-between">
                                            <h3 className="text-sm font-semibold text-emerald-400 uppercase tracking-wider">
                                                Encomendas Carregadas
                                            </h3>
                                            <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-950/60 border border-emerald-800/60 text-emerald-300">
                                                {knapsackResult.selected.length}
                                            </span>
                                        </div>
                                        {knapsackResult.selected.length === 0 ? (
                                            <p className="text-sm text-slate-500">Nenhuma encomenda coube no veículo.</p>
                                        ) : (
                                            <div className="space-y-3">
                                                {knapsackResult.selected.map((item) => (
                                                    <div
                                                        key={item.id}
                                                        className="p-4 rounded-lg bg-emerald-950/20 border border-emerald-500/40 flex items-center justify-between gap-4"
                                                    >
                                                        <div className="min-w-0">
                                                            <p className="text-sm font-semibold text-emerald-300 truncate">
                                                                {item.id} · {item.destination}
                                                            </p>
                                                            <p className="text-xs text-slate-400 mt-1">
                                                                Peso: {item.weight} kg
                                                            </p>
                                                        </div>
                                                        <span className="text-sm font-bold text-emerald-400 shrink-0">
                                                            {formatCurrency(item.value)}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    <div className="p-6 bg-slate-900 rounded-xl border border-slate-800 space-y-4">
                                        <div className="flex items-center justify-between">
                                            <h3 className="text-sm font-semibold text-rose-400 uppercase tracking-wider">
                                                Deixadas no Depósito
                                            </h3>
                                            <span className="text-xs px-2.5 py-1 rounded-full bg-rose-950/60 border border-rose-800/60 text-rose-300">
                                                {knapsackResult.rejected.length}
                                            </span>
                                        </div>
                                        {knapsackResult.rejected.length === 0 ? (
                                            <p className="text-sm text-slate-500">Todas as encomendas foram carregadas.</p>
                                        ) : (
                                            <div className="space-y-3">
                                                {knapsackResult.rejected.map((item) => (
                                                    <div
                                                        key={item.id}
                                                        className="p-4 rounded-lg bg-slate-950/70 border border-rose-500/30 flex items-center justify-between gap-4"
                                                    >
                                                        <div className="min-w-0">
                                                            <p className="text-sm font-semibold text-slate-200 truncate">
                                                                {item.id} · {item.destination}
                                                            </p>
                                                            <p className="text-xs text-slate-400 mt-1">
                                                                Peso: {item.weight} kg
                                                            </p>
                                                        </div>
                                                        <span className="text-sm font-bold text-rose-400 shrink-0">
                                                            {formatCurrency(item.value)}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div className="flex-1 bg-slate-900 rounded-xl border border-slate-800 flex items-center justify-center p-8 text-center">
                                <div className="max-w-md space-y-2">
                                    <h2 className="text-lg font-semibold text-slate-200">Otimização de Carga (Mochila 0/1)</h2>
                                    <p className="text-sm text-slate-400">
                                        Defina a capacidade do veículo, adicione encomendas ou deixe a lista vazia para testar com as 6 encomendas padrão do DF e clique em <span className="text-emerald-400 font-medium">Otimizar Carga</span>.
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {mode !== 'knapsack' && (
                    <div className="flex-1 bg-gray-900 rounded-xl border border-gray-800 overflow-hidden relative">
                        {mode === 'closestPair' && (
                            <svg viewBox="0 0 100 100" className="w-full h-full p-4">
                                {cpResult && (
                                    <line
                                        x1={cpResult.pointA.x}
                                        y1={cpResult.pointA.y}
                                        x2={cpResult.pointB.x}
                                        y2={cpResult.pointB.y}
                                        stroke="#f43f5e"
                                        strokeWidth="0.5"
                                        strokeDasharray="1,1"
                                    />
                                )}
                                {cpPointsToDraw.map(p => {
                                    const isHighlighted = cpResult && (p.id === cpResult.pointA.id || p.id === cpResult.pointB.id);
                                    return (
                                        <g key={p.id}>
                                            {isHighlighted && (
                                                <circle cx={p.x} cy={p.y} r="3" fill="#f43f5e" opacity="0.3" />
                                            )}
                                            <circle cx={p.x} cy={p.y} r={isHighlighted ? "1.5" : "1"} fill={isHighlighted ? "#f43f5e" : "#4B5563"} />
                                            <text
                                                x={p.x}
                                                y={p.y - 2}
                                                fontSize="2"
                                                fill={isHighlighted ? "#f43f5e" : "#9CA3AF"}
                                                textAnchor="middle"
                                                fontWeight={isHighlighted ? "bold" : "normal"}
                                            >
                                                {p.id}
                                            </text>
                                        </g>
                                    );
                                })}
                            </svg>
                        )}
                        {mode !== 'closestPair' && (
                            <div className="absolute inset-0 flex items-center justify-center text-gray-600 text-sm">
                                O mapa visual está ativo na aba "Agrupar".
                            </div>
                        )}
                    </div>
                )}
            </main>
        </div>
    );
}