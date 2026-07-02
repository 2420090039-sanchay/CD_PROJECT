import re

def tokenize(text):
    tokens = re.findall(r'\w+|[><=+\-*/]', text.lower())
    return tokens