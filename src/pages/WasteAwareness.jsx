import Navbar from "../components/Navbar";

export default function WasteAwareness() {
  return (
    <div className="user-home">
      <Navbar />

      <div className="page-container">
        <h1>Waste Awareness ♻️</h1>
        <p>
          Learn how to separate and dispose of waste correctly.
        </p>

        <div className="awareness-section">
          <div>
            <h2>🌱 Biodegradable Waste</h2>
            <p>
              Waste that can naturally decompose over time.
            </p>
            <h3>Examples</h3>
            <p>Food waste, vegetable peels, leaves and garden waste.</p>
            <h3>Disposal Method</h3>
            <p>
              Place biodegradable waste in the wet waste/green waste bin.
            </p>
          </div>
        </div>

        <div className="awareness-section">
          <div>
            <h2>⚠️ Non-Biodegradable / Harmful Waste</h2>
            <p>
              Waste that does not easily decompose and may harm the environment.
            </p>
            <h3>Examples</h3>
            <p>
              Plastic, batteries, electronic waste and other harmful materials.
            </p>
            <h3>Disposal Method</h3>
            <p>
              Keep harmful waste separate and give it to the appropriate waste
              collection facility.
            </p>
          </div>
        </div>

        <div className="awareness-section">
          <div>
            <h2>💡 Remember</h2>
            <p>
              Segregating waste at home makes collection easier and helps keep
              our streets clean.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
