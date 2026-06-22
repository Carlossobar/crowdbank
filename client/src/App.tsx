import { Route, Switch } from "wouter";
import Home from './pages/Home';
import Ranking from './pages/Ranking';

function App() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/ranking" component={Ranking} />
    </Switch>
  );
}

export default App;
