export default function ExportReport({ dailyLog }) {
  const download = () => {
    const blob = new Blob(
      [JSON.stringify(dailyLog, null, 2)],
      { type: "application/json" }
    );
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "study-report.json";
    a.click();
  };

  return (
    <button onClick={download}>
      ⬇️ Export Study Report
    </button>
  );
}
