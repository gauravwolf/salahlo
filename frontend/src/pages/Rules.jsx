import { useEffect, useState } from "react";
import api from "../services/api";

import {
  DndContext,
  closestCenter
} from "@dnd-kit/core";

import {
  SortableContext,
  verticalListSortingStrategy,
  arrayMove
} from "@dnd-kit/sortable";

export default function Rules() {
  const [rules, setRules] = useState([]);

  const [form, setForm] = useState({
    type: "city",
    value: "",
    integrationId: "",
    priority: 1
  });

  // 🔥 fetch rules
  const fetchRules = async () => {
    const res = await api.get("/rules");
    setRules(res.data);
  };

  useEffect(() => {
    fetchRules();
  }, []);

  // 🔥 create rule
  const handleSubmit = async () => {
    await api.post("/rules", form);
    fetchRules();
  };

  // 🔥 delete rule
  const handleDelete = async (id) => {
    await api.delete(`/rules/${id}`);
    fetchRules();
  };

  // 🔥 DRAG LOGIC
  const handleDragEnd = async (event) => {
    const { active, over } = event;

    if (!over) return;

    if (active.id !== over.id) {
      const oldIndex = rules.findIndex(r => r._id === active.id);
      const newIndex = rules.findIndex(r => r._id === over.id);

      const newItems = arrayMove(rules, oldIndex, newIndex);
      setRules(newItems);

      // 🔥 update priority
      const updated = newItems.map((rule, index) => ({
        ...rule,
        priority: index + 1
      }));

      await api.post("/rules/reorder", updated);
    }
  };

  return (
    <div className="p-6 bg-white rounded shadow mt-6">

      <h2 className="text-xl font-bold mb-4">Rule Builder</h2>

      {/* FORM */}
      <div className="mb-6">
        <select
          value={form.type}
          onChange={(e) =>
            setForm({ ...form, type: e.target.value })
          }
          className="border p-2 mb-2 w-full"
        >
          <option value="city">City</option>
          <option value="state">State</option>
          <option value="course">Course</option>
        </select>

        <input
          type="text"
          placeholder="Value"
          onChange={(e) =>
            setForm({ ...form, value: e.target.value })
          }
          className="border p-2 mb-2 w-full"
        />

        <input
          type="text"
          placeholder="Integration ID"
          onChange={(e) =>
            setForm({ ...form, integrationId: e.target.value })
          }
          className="border p-2 mb-2 w-full"
        />

        <input
          type="number"
          placeholder="Priority"
          onChange={(e) =>
            setForm({ ...form, priority: Number(e.target.value) })
          }
          className="border p-2 mb-2 w-full"
        />

        <button
          onClick={handleSubmit}
          className="bg-blue-500 text-white px-4 py-2 rounded"
        >
          Add Rule
        </button>
      </div>

      {/* 🔥 DRAG LIST */}
      <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext
          items={rules.map(r => r._id)}
          strategy={verticalListSortingStrategy}
        >

          {rules.map((rule) => (
            <div
              key={rule._id}
              id={rule._id}
              className="p-4 mb-2 bg-white border rounded shadow cursor-move"
            >
              <div className="flex justify-between items-center">

                <div>
                  <div><b>{rule.type}</b> → {rule.value}</div>
                  <div className="text-sm text-gray-500">
                    Integration: {rule.integrationId}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-sm">
                    Priority: {rule.priority}
                  </span>

                  <button
                    onClick={() => handleDelete(rule._id)}
                    className="bg-red-500 text-white px-2 py-1 rounded"
                  >
                    Delete
                  </button>
                </div>

              </div>
            </div>
          ))}

        </SortableContext>
      </DndContext>

    </div>
  );
}