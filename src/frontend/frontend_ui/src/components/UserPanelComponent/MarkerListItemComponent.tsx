import './MarkerListItemComponent.css'

function MarkerListItemComponent(){
    return (
        <>
            <div className={'marker-list-item'}>
                <div className={"ellipse"} />
                <span className={'marker-title'}>Przystanek</span>
                <div className={'vehicle-type'}>Autobus</div>
            </div>
        </>
    );
}

export default MarkerListItemComponent;