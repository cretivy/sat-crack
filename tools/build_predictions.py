#!/usr/bin/env python3
import json
import os

from dec5_rw1 import rw1_questions
from dec5_rw2 import rw2_questions
from dec5_m1 import m1_questions
from dec5_m2 import m2_questions

def main():
    print(f"RW1: {len(rw1_questions)}")
    print(f"RW2: {len(rw2_questions)}")
    print(f"M1:  {len(m1_questions)}")
    print(f"M2:  {len(m2_questions)}")
    
    all_dec5 = rw1_questions + rw2_questions + m1_questions + m2_questions
    print(f"Total Dec 5 questions: {len(all_dec5)}")
    assert len(all_dec5) == 98, f"Expected 98 questions, got {len(all_dec5)}"

    # Check unique IDs
    ids = [q["id"] for q in all_dec5]
    assert len(ids) == len(set(ids)), "Duplicate question IDs found!"

    # Prediction test structure
    test_data = {
        "id": "dec5-predictions",
        "title": "December 5 Predictions",
        "description": "Exclusive December 5 Digital SAT Prediction Test matching the official format, adaptive modules, and Bluebook interface.",
        "modules": [
            {
                "sec": "rw",
                "kind": "m1",
                "name": "Reading & Writing Module 1",
                "ids": [q["id"] for q in rw1_questions],
                "pretest": [rw1_questions[-2]["id"], rw1_questions[-1]["id"]]
            },
            {
                "sec": "rw",
                "kind": "m2",
                "name": "Reading & Writing Module 2",
                "ids": [q["id"] for q in rw2_questions],
                "pretest": [rw2_questions[-2]["id"], rw2_questions[-1]["id"]]
            },
            {
                "sec": "math",
                "kind": "m1",
                "name": "Math Module 1",
                "ids": [q["id"] for q in m1_questions],
                "pretest": [m1_questions[-2]["id"], m1_questions[-1]["id"]]
            },
            {
                "sec": "math",
                "kind": "m2",
                "name": "Math Module 2",
                "ids": [q["id"] for q in m2_questions],
                "pretest": [m2_questions[-2]["id"], m2_questions[-1]["id"]]
            }
        ],
        "questions": all_dec5
    }

    # Write data/predictions_dec5.json
    out_path = os.path.join(os.path.dirname(__file__), "..", "data", "predictions_dec5.json")
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(test_data, f, indent=2, ensure_ascii=False)
    print(f"Saved {out_path} ({os.path.getsize(out_path)} bytes)")

    # Update data/questions.json and cache/questions.json
    for q_path in [
        os.path.join(os.path.dirname(__file__), "..", "data", "questions.json"),
        os.path.join(os.path.dirname(__file__), "..", "cache", "questions.json")
    ]:
        if os.path.exists(q_path):
            with open(q_path, "r", encoding="utf-8") as f:
                data = json.load(f)
            
            existing_ids = {q["id"] for q in data.get("questions", [])}
            new_qs = [q for q in all_dec5 if q["id"] not in existing_ids]
            
            if new_qs:
                data["questions"].extend(new_qs)
                data["exported"] = data.get("exported", 0)
                with open(q_path, "w", encoding="utf-8") as f:
                    json.dump(data, f, ensure_ascii=False)
                print(f"Appended {len(new_qs)} new questions to {q_path}")
            else:
                print(f"Questions already present in {q_path}")

if __name__ == "__main__":
    main()
