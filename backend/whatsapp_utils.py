import os
import requests
from dotenv import load_dotenv

load_dotenv()

def send_whatsapp_alert(order_id: int, reason: str, predicted_hours: float, sla_hours: float):
    twilio_sid = os.getenv("TWILIO_ACCOUNT_SID")
    twilio_auth = os.getenv("TWILIO_AUTH_TOKEN")
    twilio_from = os.getenv("TWILIO_WHATSAPP_FROM", "whatsapp:+14155238886") # Default Twilio sandbox number
    team_number = os.getenv("TEAM_WHATSAPP_NUMBER")
    
    message = f"🚨 *SLA BREACH ALERT* 🚨\nOrder #{order_id} is at critical risk!\n*Issue:* {reason}\n*Predicted Time:* {predicted_hours:.1f}h\n*Promised SLA:* {sla_hours}h\n\nImmediate intervention is required to save this order!"
    
    if not twilio_sid or not twilio_auth or not team_number:
        print("\n=============================================")
        print("📲 [MOCK WHATSAPP ALERT] - (Missing Twilio .env credentials)")
        print(f"To: {team_number or 'Team Group'}")
        print(f"Message:\n{message}")
        print("=============================================\n")
        return False
        
    try:
        url = f"https://api.twilio.com/2010-04-01/Accounts/{twilio_sid}/Messages.json"
        data = {
            "From": twilio_from,
            "To": f"whatsapp:{team_number}",
            "Body": message
        }
        response = requests.post(url, data=data, auth=(twilio_sid, twilio_auth))
        
        if response.status_code in [200, 201]:
            print(f"✅ Real WhatsApp Alert successfully sent to {team_number}!")
            return True
        else:
            print(f"❌ Failed to send WhatsApp alert. Twilio responded: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ WhatsApp Request Error: {e}")
        return False
