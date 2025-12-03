const db = require("../db");

function validateNonNegativeNumber(rawValue, fieldName) {
     const value = Number(rawValue);

     if (!Number.isFinite(value)) {
          return { valid: false, message: `${fieldName} must be a number` };
     }

     if (value < 0) {
          return { valid: false, message: `${fieldName} cannot be negative` };
     }

     return { valid: true, value };
}

exports.getAllRoutes = async (req, res) => {
     try {
          const [rows] = await db.query("SELECT * FROM routes");
          res.json(rows);
     } catch (error) {
          res.status(500).json({ error: error.message });
     }
};

exports.getRoute = async (req, res) => {
     const { id } = req.params;

     try {
          const [rows] = await db.query("SELECT * FROM routes WHERE id = ?", [id]);

          if (rows.length === 0) {
               return res.status(404).json({ message: "Route not found" });
          }

          res.json(rows[0]);
     } catch (error) {
          res.status(500).json({ error: error.message });
     }
};

exports.createRoute = async (req, res) => {
     const { origin, destination, distance_km, estimated_time_minutes } = req.body;

     const distanceValidation = validateNonNegativeNumber(
          distance_km,
          "distance_km"
     );
     if (!distanceValidation.valid) {
          return res.status(400).json({ error: distanceValidation.message });
     }

     const timeValidation = validateNonNegativeNumber(
          estimated_time_minutes,
          "estimated_time_minutes"
     );
     if (!timeValidation.valid) {
          return res.status(400).json({ error: timeValidation.message });
     }

     try {
          await db.query(
               "INSERT INTO routes (origin, destination, distance_km, estimated_time_minutes) VALUES (?, ?, ?, ?)",
               [
                    origin,
                    destination,
                    distanceValidation.value,
                    timeValidation.value,
               ]
          );

          res.json({ message: "Route created successfully" });
     } catch (error) {
          res.status(500).json({ error: error.message });
     }
};

exports.updateRoute = async (req, res) => {
     const { id } = req.params;
     const { origin, destination, distance_km, estimated_time_minutes } = req.body;

     const fields = [];
     const params = [];

     if (origin !== undefined) {
          fields.push("origin = ?");
          params.push(origin);
     }

     if (destination !== undefined) {
          fields.push("destination = ?");
          params.push(destination);
     }

     if (distance_km !== undefined) {
          const distanceValidation = validateNonNegativeNumber(
               distance_km,
               "distance_km"
          );
          if (!distanceValidation.valid) {
               return res.status(400).json({ error: distanceValidation.message });
          }
          fields.push("distance_km = ?");
          params.push(distanceValidation.value);
     }

     if (estimated_time_minutes !== undefined) {
          const timeValidation = validateNonNegativeNumber(
               estimated_time_minutes,
               "estimated_time_minutes"
          );
          if (!timeValidation.valid) {
               return res.status(400).json({ error: timeValidation.message });
          }
          fields.push("estimated_time_minutes = ?");
          params.push(timeValidation.value);
     }

     if (fields.length === 0) {
          return res.status(400).json({ error: "No fields to update" });
     }

     params.push(id);

     try {
          await db.query(
               `UPDATE routes SET ${fields.join(", ")} WHERE id = ?`,
               params
          );

          res.json({ message: "Route updated successfully" });
     } catch (error) {
          res.status(500).json({ error: error.message });
     }
};

exports.deleteRoute = async (req, res) => {
     const { id } = req.params;

     try {
          await db.query("DELETE FROM routes WHERE id=?", [id]);
          res.json({ message: "Route deleted successfully" });
     } catch (error) {
          res.status(500).json({ error: error.message });
     }
};
