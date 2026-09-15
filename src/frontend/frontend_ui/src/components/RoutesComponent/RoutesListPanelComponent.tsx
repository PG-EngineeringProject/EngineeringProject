import "./RoutesListPanelComponent.css";

function RoutesListPanelComponent({ switchView }: any) {
  return (
    <div className="user-panel-routes-container">
      <div className="routes-container-item">
        <button onClick={() => switchView()} className="return-button">
          ⭠
        </button>
        <button className="schedule-button">Rozkład</button>
      </div>
      <div className="routes-container-item">
        <div className="routes-list">
          <div className="routes-list-item">
            <div className="route-info number">333</div>
            <div className="route-info">
              Muzeum Westerplatte - Terminal Portowy 01
            </div>
            <div className="route-info">1h 15 min</div>
          </div>
          <div className="routes-list-item">
            <div className="route-info number">111</div>
            <div className="route-info">Gdynia Karwiny Nowowiczlińska 03</div>
            <div className="route-info">7 min</div>
          </div>
          <div className="routes-list-item">
            <div className="route-info number">4</div>
            <div className="route-info">Gdynia Wrzeszcz PKP 02</div>
            <div className="route-info">13 min</div>
          </div>
          <div className="routes-list-item">
            <div className="route-info number">333</div>
            <div className="route-info">
              Muzeum Westerplatte - Terminal Portowy 01
            </div>
            <div className="route-info">1h 15 min</div>
          </div>
          <div className="routes-list-item">
            <div className="route-info number">111</div>
            <div className="route-info">Gdynia Karwiny Nowowiczlińska 03</div>
            <div className="route-info">7 min</div>
          </div>
          <div className="routes-list-item">
            <div className="route-info number">4</div>
            <div className="route-info">Gdynia Wrzeszcz PKP 02</div>
            <div className="route-info">13 min</div>
          </div>
          <div className="routes-list-item">
            <div className="route-info number">333</div>
            <div className="route-info">
              Muzeum Westerplatte - Terminal Portowy 01
            </div>
            <div className="route-info">1h 15 min</div>
          </div>
          <div className="routes-list-item">
            <div className="route-info number">111</div>
            <div className="route-info">Gdynia Karwiny Nowowiczlińska 03</div>
            <div className="route-info">7 min</div>
          </div>
          <div className="routes-list-item">
            <div className="route-info number">4</div>
            <div className="route-info">Gdynia Wrzeszcz PKP 02</div>
            <div className="route-info">13 min</div>
          </div>
          <div className="routes-list-item">
            <div className="route-info number">333</div>
            <div className="route-info">
              Muzeum Westerplatte - Terminal Portowy 01
            </div>
            <div className="route-info">1h 15 min</div>
          </div>
          <div className="routes-list-item">
            <div className="route-info number">111</div>
            <div className="route-info">Gdynia Karwiny Nowowiczlińska 03</div>
            <div className="route-info">7 min</div>
          </div>
          <div className="routes-list-item">
            <div className="route-info number">4</div>
            <div className="route-info">Gdynia Wrzeszcz PKP 02</div>
            <div className="route-info">13 min</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RoutesListPanelComponent;
