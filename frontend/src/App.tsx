import './App.css'
import { useEffect, useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/';

function App() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    async function fetchData() {
      const response = await fetch(`${API_URL}/health`);
      const json = await response.json();
      setData(json);
      console.log(json);
    }

    fetchData();
  }, []);

  return (
    <div>
      Api url: {API_URL}
      <pre>{JSON.stringify(data, null, 2)}</pre>
    </div>
  )
}

export default App;
