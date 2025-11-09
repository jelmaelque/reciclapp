import React, { useState, useEffect } from "react";

const API_URL = "https://script.google.com/macros/s/AKfycbwiPYVh8mD3Q2alaCMbow7tI8W5P_HiNZeuayD9czaExmW0-d1q4m1CiQOQe2IxJ-ct7w/exec";

export default function EmptyPackagingForm() {
  const [name, setName] = useState("");
  const [cpf, setCpf] = useState("");
  const [count, setCount] = useState(0);
  const [used, setUsed] = useState("no");
  const [submissions, setSubmissions] = useState([]);
  const [error, setError] = useState("");
  const [searchCpf, setSearchCpf] = useState("");

  function onlyDigits(value) {
    return value.replace(/\D/g, "");
  }

  function validateCpf(raw) {
    const digits = onlyDigits(raw);
    return digits.length === 11;
  }

  // Carregar histórico salvo
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("submissions") || "[]");
    setSubmissions(saved);
  }, []);

  // Salvar histórico local quando mudar
  useEffect(() => {
    localStorage.setItem("submissions", JSON.stringify(submissions));
  }, [submissions]);

  async function syncToSheet(entry) {
    try {
      await fetch(API_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(entry)
      });
    } catch (err) {
      console.log("Sem conexão. Será sincronizado depois.");
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!validateCpf(cpf)) {
      setError("CPF inválido.");
      return;
    }

    if (!name.trim()) {
      setError("Informe o nome.");
      return;
    }

    const numericCount = Number(count) || 0;
    const adjusted = used === "yes" ? Math.max(0, numericCount - 3) : numericCount;

    const entry = {
      id: Date.now(),
      name: name.trim(),
      cpf: onlyDigits(cpf),
      presented: numericCount,
      used: used === "yes",
      finalCount: adjusted,
      date: new Date().toLocaleString(),
    };

    setSubmissions([entry, ...submissions]);
    syncToSheet(entry);

    setName("");
    setCpf("");
    setCount(0);
    setUsed("no");
  }

  function searchClient() {
    const result = submissions.find((s) => s.cpf === onlyDigits(searchCpf));
    if (result) setName(result.name);
    else setName("");
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
      <div className="w-full max-w-3xl bg-white rounded-2xl shadow-md p-6">

        <h1 className="text-2xl font-semibold mb-4">Registro de Embalagens Vazias</h1>

        <div className="mb-6 p-4 border rounded-lg bg-orange-50">
          <h2 className="font-medium mb-2">Buscar cliente pelo CPF</h2>
          <div className="flex gap-3">
            <input
              value={searchCpf}
              onChange={(e) => setSearchCpf(e.target.value)}
              className="border rounded-lg p-2 flex-1"
              placeholder="Digite o CPF"
            />
            <button onClick={searchClient} className="px-4 py-2 rounded-lg bg-orange-600 text-white">
              Buscar
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium">Nome</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 block w-full rounded-lg border p-2"
            />
          </div>

          <div>
            <label className="block text-sm font-medium">CPF</label>
            <input
              value={cpf}
              onChange={(e) => setCpf(e.target.value)}
              className="mt-1 block w-full rounded-lg border p-2"
            />
          </div>

          <div>
            <label className="block text-sm font-medium">Embalagens apresentadas</label>
            <input
              type="number"
              min={0}
              value={count}
              onChange={(e) => setCount(e.target.value)}
              className="mt-1 block w-48 rounded-lg border p-2"
            />
          </div>

          <div>
            <label className="block text-sm font-medium">Usou o produto?</label>
            <div className="mt-2 flex gap-4">
              <label className="inline-flex items-center">
                <input type="radio" value="yes" checked={used === "yes"} onChange={(e) => setUsed(e.target.value)} /> Sim (-3)
              </label>
              <label className="inline-flex items-center">
                <input type="radio" value="no" checked={used === "no"} onChange={(e) => setUsed(e.target.value)} /> Não
              </label>
            </div>
          </div>

          {error && <div className="text-red-600">{error}</div>}

          <button type="submit" className="px-4 py-2 rounded-lg bg-orange-600 text-white">Registrar</button>
        </form>

        <hr className="my-6" />

        <h2 className="text-lg font-medium mb-3">Últimos registros</h2>
        {submissions.length === 0 ? <p className="text-sm text-gray-500">Nenhum registro ainda.</p> : (
          <div className="max-h-64 overflow-y-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-2">Nome</th>
                  <th className="p-2">CPF</th>
                  <th className="p-2">Apresentou</th>
                  <th className="p-2">Usou?</th>
                  <th className="p-2">Final</th>
                  <th className="p-2">Data</th>
                </tr>
              </thead>
              <tbody>
                {submissions.map((s) => (
                  <tr key={s.id} className="border-t">
                    <td className="p-2">{s.name}</td>
                    <td className="p-2">{s.cpf}</td>
                    <td className="p-2">{s.presented}</td>
                    <td className="p-2">{s.used ? "Sim" : "Não"}</td>
                    <td className="p-2">{s.finalCount}</td>
                    <td className="p-2">{s.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
