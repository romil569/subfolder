import React, { useState, useEffect } from 'react';

interface Subprogram {
  id: number;
  name: string;
}

interface Program {
  id: number;
  name: string;
  subprograms: Subprogram[];
}

const ProgramsManager: React.FC = () => {
  const [programs, setPrograms] = useState<Program[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [newProgramName, setNewProgramName] = useState('');
  const [editingProgramId, setEditingProgramId] = useState<number | null>(null);
  const [editedProgramName, setEditedProgramName] = useState('');

  const [newSubprogramNames, setNewSubprogramNames] = useState<Record<number, string>>({});
  const [editingSubprogramId, setEditingSubprogramId] = useState<number | null>(null);
  const [editingSubprogramParentId, setEditingSubprogramParentId] = useState<number | null>(null);
  const [editedSubprogramName, setEditedSubprogramName] = useState('');

  const [expandedPrograms, setExpandedPrograms] = useState<number[]>([]);

  useEffect(() => {
    const fetchPrograms = async () => {
      try {
        const response = await fetch('http://localhost:8081/programs');
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setPrograms(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchPrograms();
  }, []);

  const addProgram = () => {
    if (newProgramName.trim() === '') return;
    const newProgram: Program = {
      id: programs.length > 0 ? Math.max(...programs.map(p => p.id)) + 1 : 1,
      name: newProgramName,
      subprograms: [],
    };
    setPrograms([...programs, newProgram]);
    setNewProgramName('');
  };

  const startEditProgram = (program: Program) => {
    setEditingProgramId(program.id);
    setEditedProgramName(program.name);
  };

  const saveEditProgram = (programId: number) => {
    setPrograms(programs.map(program =>
      program.id === programId
        ? { ...program, name: editedProgramName }
        : program
    ));
    setEditingProgramId(null);
    setEditedProgramName('');
  };

  const deleteProgram = (programId: number) => {
    setPrograms(programs.filter(program => program.id !== programId));
  };

  const addSubprogram = (programId: number) => {
    const newSubprogramNameForProgram = newSubprogramNames[programId] || '';
    if (newSubprogramNameForProgram.trim() === '') return;

    setPrograms(programs.map(program =>
      program.id === programId
        ? {
            ...program,
            subprograms: [
              ...program.subprograms,
              {
                id: program.subprograms.length > 0 ? Math.max(...program.subprograms.map(s => s.id)) + 1 : 1,
                name: newSubprogramNameForProgram,
              },
            ],
          }
        : program
    ));
    setNewSubprogramNames(prev => ({ ...prev, [programId]: '' }));
  };

  const startEditSubprogram = (programId: number, subprogram: Subprogram) => {
    setEditingSubprogramParentId(programId);
    setEditingSubprogramId(subprogram.id);
    setEditedSubprogramName(subprogram.name);
  };

  const saveEditSubprogram = (programId: number, subprogramId: number) => {
    setPrograms(programs.map(program =>
      program.id === programId
        ? {
            ...program,
            subprograms: program.subprograms.map(subprogram =>
              subprogram.id === subprogramId
                ? { ...subprogram, name: editedSubprogramName }
                : subprogram
            ),
          }
        : program
    ));
    setEditingSubprogramParentId(null);
    setEditingSubprogramId(null);
    setEditedSubprogramName('');
  };

  const deleteSubprogram = (programId: number, subprogramId: number) => {
    setPrograms(programs.map(program =>
      program.id === programId
        ? { ...program, subprograms: program.subprograms.filter(subprogram => subprogram.id !== subprogramId) }
        : program
    ));
  };

  const toggleProgramExpansion = (programId: number) => {
    setExpandedPrograms(prev => {
      if (prev.includes(programId)) {
        return prev.filter(id => id !== programId);
      } else {
        return [...prev, programId];
      }
    });
  };

  if (loading) {
    return <div className="p-4">Loading programs...</div>;
  }

  if (error) {
    return <div className="p-4 text-red-500">Error: {error}</div>;
  }

  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-4">Programs Manager</h2>

      <div className="mb-6 p-4 border rounded-lg shadow-sm">
        <h3 className="text-xl font-semibold mb-3">Add New Program</h3>
        <div className="flex flex-col space-y-3">
          <input
            type="text"
            placeholder="Program Name"
            value={newProgramName}
            onChange={(e) => setNewProgramName(e.target.value)}
            className="p-2 border rounded-md"
          />
          <button onClick={addProgram} className="p-2 bg-blue-500 text-white rounded-md hover:bg-blue-600">
            Add Program
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {programs.map((program) => (
          <div key={program.id} className="p-4 border rounded-lg shadow-sm bg-gray-50">
            {editingProgramId === program.id ? (
              <div className="flex flex-col space-y-2">
                <input
                  type="text"
                  value={editedProgramName}
                  onChange={(e) => setEditedProgramName(e.target.value)}
                  className="p-2 border rounded-md"
                />
                <div className="flex space-x-2">
                  <button onClick={() => saveEditProgram(program.id)} className="p-2 bg-green-500 text-white rounded-md hover:bg-green-600">
                    Save
                  </button>
                  <button onClick={() => setEditingProgramId(null)} className="p-2 bg-gray-300 text-gray-800 rounded-md hover:bg-gray-400">
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex justify-between items-center">
                  <h3 className="text-xl font-semibold">{program.name}</h3>
                  <div className="flex space-x-2">
                    <button onClick={() => startEditProgram(program)} className="p-1 bg-yellow-500 text-white rounded-md hover:bg-yellow-600">
                      Edit
                    </button>
                    <button onClick={() => deleteProgram(program.id)} className="p-1 bg-red-500 text-white rounded-md hover:bg-red-600">
                      Delete
                    </button>
                    <button onClick={() => toggleProgramExpansion(program.id)} className="p-1 bg-gray-200 rounded-full">
                      {expandedPrograms.includes(program.id) ? 'Collapse' : 'Expand'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {expandedPrograms.includes(program.id) && (
              <div className="ml-4 mt-4 space-y-2">
                <h4 className="text-lg font-medium mb-2">Subprograms</h4>
                {program.subprograms.length === 0 ? (
                  <p className="text-gray-500">No subprograms yet.</p>
                ) : (
                  program.subprograms.map((subprogram) => (
                    <div key={subprogram.id} className="p-3 border rounded-md bg-white">
                      {editingSubprogramId === subprogram.id && editingSubprogramParentId === program.id ? (
                        <div className="flex flex-col space-y-2">
                          <input
                            type="text"
                            value={editedSubprogramName}
                            onChange={(e) => setEditedSubprogramName(e.target.value)}
                            className="p-2 border rounded-md"
                          />
                          <div className="flex space-x-2">
                            <button onClick={() => saveEditSubprogram(program.id, subprogram.id)} className="p-2 bg-green-500 text-white rounded-md hover:bg-green-600">
                              Save
                            </button>
                            <button onClick={() => { setEditingSubprogramId(null); setEditingSubprogramParentId(null); }} className="p-2 bg-gray-300 text-gray-800 rounded-md hover:bg-gray-400">
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex justify-between items-center">
                          <div>
                            <h5 className="font-semibold">{subprogram.name}</h5>
                          </div>
                          <div className="flex space-x-2">
                            <button onClick={() => startEditSubprogram(program.id, subprogram)} className="p-1 bg-yellow-500 text-white rounded-md hover:bg-yellow-600">
                              Edit
                            </button>
                            <button onClick={() => deleteSubprogram(program.id, subprogram.id)} className="p-1 bg-red-500 text-white rounded-md hover:bg-red-600">
                              Delete
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                )}

                <div className="mt-4 p-3 border rounded-lg bg-gray-100">
                  <h5 className="text-md font-semibold mb-2">Add New Subprogram</h5>
                  <div className="flex flex-col space-y-2">
                    <input
                      type="text"
                      placeholder="Subprogram Name"
                      value={newSubprogramNames[program.id] || ''}
                      onChange={(e) => setNewSubprogramNames(prev => ({ ...prev, [program.id]: e.target.value }))}
                      className="p-2 border rounded-md"
                    />
                    <button
                      onClick={() => addSubprogram(program.id)}
                      className="p-2 bg-green-500 text-white rounded-md hover:bg-green-600"
                    >
                      Add Subprogram
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProgramsManager;