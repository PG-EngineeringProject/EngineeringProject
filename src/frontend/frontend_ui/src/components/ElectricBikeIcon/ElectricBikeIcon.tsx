import "./ElectricBikeIcon.css"
import {Bike, Zap} from 'lucide-react';

export const ElectricBikeIcon = ({size = 24, className = ''}: { size?: number, className?: string }) => {
    return (
        <div className="electric-bike-icon-wrapper" style={{width: size, height: size}}>
            <Bike className={`${className}`} size={size}/>
            <div className="zap-badge">
                <Zap className={`${className}`} size={size * 0.45} fill="currentColor"/>
            </div>
        </div>
    );
};