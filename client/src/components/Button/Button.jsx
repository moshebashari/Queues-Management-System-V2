import { Button } from 'antd';

function Btn({text, ...rest}) {
    return <Button {...rest}>{text}</Button>
}

export default Btn