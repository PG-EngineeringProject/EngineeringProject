import './FilterPanelComponent.css'

function FilterPanelComponent() {
    return (
        <div
            className={'user-panel-subcomponent'}
            style={{
                display: 'flex',
                justifyContent: 'center',
            }}>
            <div className={'buttons-board'}>
                <div>
                    <button className={'filter-button'}>Wszystkie</button>
                </div>
                <div>
                    <button className={'filter-button'}>Autobus</button>
                </div>
                <div>
                    <button className={'filter-button'}>Tramwaj</button>
                </div>
                <div>
                    <button className={'filter-button'}>Rower</button>
                </div>
            </div>
        </div>
    );
}

export default FilterPanelComponent;