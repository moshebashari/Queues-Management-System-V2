import { ArrowLeftOutlined, CopyOutlined, ShopOutlined } from "@ant-design/icons"
import {Avatar, Card, Flex, Typography, Tag, message } from "antd"
const { Text } = Typography;
import Btn from "../Button/Button"

const handleCopyLink = async (uuid) => {
    const url = `${window.location.origin}/${uuid}`;
    try {
      await navigator.clipboard.writeText(url);
      message.success('הקישור הישיר הועתק ללוח')
    } catch {
      message.error('לא הצלחנו להעתיק את הקישור');
    }
  };


function ListCard({ key, size, uuid, name, city, hours, avatar, isOpen }) {
    return <Card key={key} size={size}>
        <Flex justify="space-between" align="center" wrap gap={12}>
            <Flex align="center" gap={12}>
                <Avatar size={70} src={avatar || undefined} icon={<ShopOutlined />} />
                <div>
                    <div style={{ fontWeight: 600, fontSize: 16, textAlign: 'right' }}>{name}</div>
                    <Text type="secondary" style={{ fontWeight: 600, textAlign: 'right' }}>{city} • {hours}</Text>
                    <div style={{ marginTop: 4, textAlign: 'right' }}>
                        <Tag color="green" style={{backgroundColor: '#eaeaea'}}>{`פעיל / ${isOpen ? 'פתוח' : 'סגור'}`}</Tag>
                    </div>
                </div>
            </Flex>
            <Flex gap={8} wrap>
                <Btn icon={<CopyOutlined />} text="העתק קישור ישיר" onClick={() => handleCopyLink(uuid)}/>
                <Btn type="primary" icon={<ArrowLeftOutlined />} href={`/${uuid}`} text="כניסה למספרה" />
            </Flex>
        </Flex>
    </Card>
}

export default ListCard