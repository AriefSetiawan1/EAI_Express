const db = require("../db");

const ALLOWED_STATUSES = ["active", "maintenance", "inactive"];

function validateCapacity(rawCapacity) {
     const capacity = Number(rawCapacity);

     if (!Number.isInteger(capacity)) {
          return { valid: false, message: "Capacity must be an integer" };
     }

     if (capacity < 0) {
          return { valid: false, message: "Capacity cannot be negative" };
     }

     return { valid: true, value: capacity };
}

function validateStatus(rawStatus) {
     // Allow undefined → will use default "active" on create, or keep existing on update
     if (rawStatus === undefined || rawStatus === null || rawStatus === "") {
          return { valid: true, value: undefined };
     }

     const status = String(rawStatus).toLowerCase();

     if (!ALLOWED_STATUSES.includes(status)) {
          return {
               valid: false,
               message: `Status must be one of: ${ALLOWED_STATUSES.join(", ")}`,
          };
     }

     return { valid: true, value: status };
}

exports.getAllBuses = async (req, res) => {
     try {
          const [rows] = await db.query("SELECT * FROM buses");
          res.json(rows);
     } catch (error) {
          res.status(500).json({ error: error.message });
     }
};

exports.getBus = async (req, res) => {
     const { id } = req.params;

     try {
          const [rows] = await db.query("SELECT * FROM buses WHERE id = ?", [id]);

          if (rows.length === 0) {
               return res.status(404).json({ message: "Bus not found" });
          }

          res.json(rows[0]);
     } catch (error) {
          res.status(500).json({ error: error.message });
     }
};

exports.createBus = async (req, res) => {
     const { bus_number, capacity, status } = req.body;

     // Validasi capacity
     const capacityValidation = validateCapacity(capacity);
     if (!capacityValidation.valid) {
          return res.status(400).json({ error: capacityValidation.message });
     }

     // Validasi status (boleh kosong, nanti default "active")
     const statusValidation = validateStatus(status);
     if (!statusValidation.valid) {
          return res.status(400).json({ error: statusValidation.message });
     }

     const finalStatus = statusValidation.value || "active";

     try {
          await db.query(
               "INSERT INTO buses (bus_number, capacity, status) VALUES (?, ?, ?)",
               [bus_number, capacityValidation.value, finalStatus]
          );

          res.json({ message: "Bus created successfully" });
     } catch (error) {
          res.status(500).json({ error: error.message });
     }
};

exports.updateBus = async (req, res) => {
     const { id } = req.params;
     const { bus_number, capacity, status } = req.body;

     const fields = [];
     const params = [];

     if (bus_number !== undefined) {
          fields.push("bus_number = ?");
          params.push(bus_number);
     }

     if (capacity !== undefined) {
          const capacityValidation = validateCapacity(capacity);
          if (!capacityValidation.valid) {
               return res.status(400).json({ error: capacityValidation.message });
          }
          fields.push("capacity = ?");
          params.push(capacityValidation.value);
     }

     if (status !== undefined) {
          const statusValidation = validateStatus(status);
          if (!statusValidation.valid) {
               return res.status(400).json({ error: statusValidation.message });
          }
          fields.push("status = ?");
          params.push(statusValidation.value);
     }

     if (fields.length === 0) {
          return res.status(400).json({ error: "No fields to update" });
     }

     params.push(id);

     try {
          await db.query(
               `UPDATE buses SET ${fields.join(", ")} WHERE id = ?`,
               params
          );

          res.json({ message: "Bus updated successfully" });
     } catch (error) {
          res.status(500).json({ error: error.message });
     }
};

exports.deleteBus = async (req, res) => {
     const { id } = req.params;

     try {
          await db.query("DELETE FROM buses WHERE id = ?", [id]);
          res.json({ message: "Bus deleted successfully" });
     } catch (error) {
          res.status(500).json({ error: error.message });
     }
};
