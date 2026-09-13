import './FilterPanelComponent.css'
import {MarkerFilter} from "../../utils/MarkerFilter.ts";

export interface FilterPanelComponentProps {
    setFilter: React.Dispatch<React.SetStateAction<MarkerFilter>>;
}

function FilterPanelComponent({setFilter}: FilterPanelComponentProps) {
    return (
        <div
            className={'user-panel-subcomponent'}
            style={{
                display: 'flex',
                justifyContent: 'center',
            }}>
            <div className={'buttons-board'}>
                <div>
                    <button className={'filter-button'} onClick={() => setFilter(MarkerFilter.ALL)}>Wszystkie</button>
                </div>
                <div>
                    <button className={'filter-button'} onClick={() => setFilter(MarkerFilter.BUS)}>Autobus</button>
                </div>
                <div>
                    <button className={'filter-button'} onClick={() => setFilter(MarkerFilter.TRAM)}>Tramwaj</button>
                </div>
                <div>
                    <button className={'filter-button'} onClick={() => setFilter(MarkerFilter.BIKE)}>Rower</button>
                </div>
            </div>
        </div>
    );
}

export default FilterPanelComponent;