import os
import re
import urllib.request
import xml.etree.ElementTree as ET
from flask import Flask, jsonify, render_template

app = Flask(__name__)

FEED_URL = "https://docs.cloud.google.com/feeds/bigquery-release-notes.xml"

def fetch_and_parse_feed():
    try:
        req = urllib.request.Request(
            FEED_URL, 
            headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'}
        )
        with urllib.request.urlopen(req) as response:
            xml_data = response.read()
        
        # Parse XML
        root = ET.fromstring(xml_data)
        
        # Atom namespace
        namespace = {'atom': 'http://www.w3.org/2005/Atom'}
        
        entries = []
        for entry in root.findall('atom:entry', namespace):
            title = entry.find('atom:title', namespace)
            updated = entry.find('atom:updated', namespace)
            link_elem = entry.find('atom:link[@rel="alternate"]', namespace)
            if link_elem is None:
                link_elem = entry.find('atom:link', namespace)
            
            link = link_elem.get('href') if link_elem is not None else ""
            date_str = title.text if title is not None else ""
            updated_str = updated.text if updated is not None else ""
            
            content_elem = entry.find('atom:content', namespace)
            content_html = content_elem.text if content_elem is not None else ""
            
            # Split the content HTML into individual updates by <h3> tags
            # Format: <h3>Type</h3> <p>Content</p>
            pattern = r'<h3>(.*?)</h3>(.*?)(?=<h3>|$)'
            matches = re.findall(pattern, content_html, re.DOTALL)
            
            if not matches:
                # Fallback if no h3 is found
                entries.append({
                    "id": entry.find('atom:id', namespace).text if entry.find('atom:id', namespace) is not None else "",
                    "date": date_str,
                    "updated": updated_str,
                    "type": "General",
                    "html": content_html,
                    "text": re.sub('<[^<]+?>', '', content_html).strip(),
                    "link": link
                })
            else:
                for idx, match in enumerate(matches):
                    u_type = match[0].strip()
                    u_html = match[1].strip()
                    # Strip HTML tags to get raw text for tweeting
                    u_text = re.sub('<[^<]+?>', '', u_html).strip()
                    # Collapse multiple spaces/newlines
                    u_text = re.sub(r'\s+', ' ', u_text)
                    
                    entries.append({
                        "id": f"{entry.find('atom:id', namespace).text}_{idx}" if entry.find('atom:id', namespace) is not None else f"{date_str}_{idx}",
                        "date": date_str,
                        "updated": updated_str,
                        "type": u_type,
                        "html": u_html,
                        "text": u_text,
                        "link": link
                    })
        return entries, None
    except Exception as e:
        return [], str(e)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/release-notes')
def get_release_notes():
    entries, error = fetch_and_parse_feed()
    if error:
        return jsonify({"success": False, "error": error}), 500
    return jsonify({"success": True, "data": entries})

if __name__ == '__main__':
    app.run(debug=True, port=5000)
