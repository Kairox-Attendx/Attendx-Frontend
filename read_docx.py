import zipfile
import xml.etree.ElementTree as ET
import sys

def read_docx(file_path, out_file):
    try:
        with zipfile.ZipFile(file_path, 'r') as docx:
            xml_content = docx.read('word/document.xml')
            tree = ET.fromstring(xml_content)
            
            # The namespace for Word XML
            namespaces = {'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
            
            # Find all text nodes
            texts = []
            for node in tree.iterfind('.//w:t', namespaces):
                if node.text:
                    texts.append(node.text)
                    
            with open(out_file, 'w', encoding='utf-8') as f:
                f.write('\n'.join(texts))
    except Exception as e:
        print(f"Error reading {file_path}: {e}")

if __name__ == '__main__':
    read_docx(sys.argv[1], sys.argv[2])
